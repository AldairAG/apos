package com.api.apos.aplication.pos.orden;

import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

import org.springframework.stereotype.Service;

import com.api.apos.domain.catalogo.ingrediente.Ingrediente;
import com.api.apos.domain.catalogo.ingrediente.IngredienteRepository;
import com.api.apos.domain.identidad.sucursal.Sucursal;
import com.api.apos.domain.inventario.existencia.Existencia;
import com.api.apos.domain.inventario.existencia.ExistenciaRepository;
import com.api.apos.domain.inventario.existencia.enums.ConceptoMovimientoInventario;
import com.api.apos.domain.inventario.existencia.enums.TipoMovimientoInventario;
import com.api.apos.domain.inventario.existencia.errors.ExistenciaErrors;
import com.api.apos.domain.inventario.materiales.Material;
import com.api.apos.domain.inventario.materiales.MaterialRepository;
import com.api.apos.domain.inventario.movimiento.MovimientoInventario;
import com.api.apos.domain.inventario.movimiento.MovimientoInventarioRepository;
import com.api.apos.domain.pos.detalle_extra.DetalleExtra;
import com.api.apos.domain.pos.detalle_orden.DetalleOrden;
import com.api.apos.middleware.AppException;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class OrdenInventarioService {

    private final IngredienteRepository ingredienteRepository;
    private final ExistenciaRepository existenciaRepository;
    private final MaterialRepository materialRepository;
    private final MovimientoInventarioRepository movimientoInventarioRepository;

    public Map<Long, Double> calcularConsumo(List<DetalleOrden> detalles) {
        Map<Long, Double> consumo = new HashMap<>();
        if (detalles == null || detalles.isEmpty()) {
            return consumo;
        }

        for (DetalleOrden detalle : detalles) {
            int cantidadDetalle = detalle.getCantidad() != null ? detalle.getCantidad() : 0;
            if (cantidadDetalle <= 0 || detalle.getProducto() == null) {
                continue;
            }

            List<Ingrediente> ingredientes = ingredienteRepository.findByProductoId(detalle.getProducto().getId());
            for (Ingrediente ingrediente : ingredientes) {
                if (ingrediente.getMaterial() == null || ingrediente.getCantidad() == null) {
                    continue;
                }
                double requerido = ingrediente.getCantidad() * cantidadDetalle;
                if (requerido > 0.0) {
                    consumo.merge(ingrediente.getMaterial().getId(), requerido, Double::sum);
                }
            }

            if (detalle.getExtras() != null) {
                for (DetalleExtra extra : detalle.getExtras()) {
                    if (extra.getOpcion() == null || extra.getOpcion().getMaterial() == null) {
                        continue;
                    }
                    int cantidadExtra = extra.getCantidad() != null ? extra.getCantidad() : 0;
                    double requeridoExtra = (double) cantidadExtra * cantidadDetalle;
                    if (requeridoExtra > 0.0) {
                        consumo.merge(extra.getOpcion().getMaterial().getId(), requeridoExtra, Double::sum);
                    }
                }
            }
        }

        return consumo;
    }

    public void aplicarDeltaInventario(
            Sucursal sucursal,
            Map<Long, Double> consumoAnterior,
            Map<Long, Double> consumoNuevo,
            String referencia) {
        Set<Long> materialIds = new HashSet<>();
        materialIds.addAll(consumoAnterior.keySet());
        materialIds.addAll(consumoNuevo.keySet());

        for (Long materialId : materialIds) {
            double anterior = consumoAnterior.getOrDefault(materialId, 0.0);
            double nuevo = consumoNuevo.getOrDefault(materialId, 0.0);
            double delta = nuevo - anterior;

            if (Math.abs(delta) < 1e-9) {
                continue;
            }

            if (delta > 0.0) {
                Existencia existencia = existenciaRepository
                        .findBySucursalIdAndMaterialId(sucursal.getId(), materialId)
                        .orElseThrow(() -> new AppException(ExistenciaErrors.STOCK_INSUFICIENTE));

                double disponible = existencia.getCantidadDisponible() != null
                        ? existencia.getCantidadDisponible()
                        : 0.0;
                if (disponible < delta) {
                    throw new AppException(ExistenciaErrors.STOCK_INSUFICIENTE);
                }

                double resultante = disponible - delta;
                existencia.setCantidadDisponible(resultante);
                existenciaRepository.save(existencia);

                movimientoInventarioRepository.save(MovimientoInventario.builder()
                        .sucursal(sucursal)
                        .material(existencia.getMaterial())
                        .tipoMovimiento(TipoMovimientoInventario.SALIDA)
                        .concepto(ConceptoMovimientoInventario.VENTA)
                        .cantidad(delta)
                        .stockAnterior(disponible)
                        .stockResultante(resultante)
                        .nota(referencia)
                        .build());
            } else {
                double reintegro = Math.abs(delta);
                Existencia existencia = existenciaRepository
                        .findBySucursalIdAndMaterialId(sucursal.getId(), materialId)
                        .orElseGet(() -> {
                            Material material = materialRepository.findById(materialId)
                                    .orElse(null);
                            if (material == null) {
                                return null;
                            }
                            return Existencia.builder()
                                    .sucursal(sucursal)
                                    .material(material)
                                    .cantidadDisponible(0.0)
                                    .existenciaMinima(0.0)
                                    .build();
                        });

                if (existencia == null) {
                    continue;
                }

                double anteriorStock = existencia.getCantidadDisponible() != null
                        ? existencia.getCantidadDisponible()
                        : 0.0;
                double resultante = anteriorStock + reintegro;
                existencia.setCantidadDisponible(resultante);
                existenciaRepository.save(existencia);

                movimientoInventarioRepository.save(MovimientoInventario.builder()
                        .sucursal(sucursal)
                        .material(existencia.getMaterial())
                        .tipoMovimiento(TipoMovimientoInventario.ENTRADA)
                        .concepto(ConceptoMovimientoInventario.VENTA)
                        .cantidad(reintegro)
                        .stockAnterior(anteriorStock)
                        .stockResultante(resultante)
                        .nota(referencia)
                        .build());
            }
        }
    }
}
