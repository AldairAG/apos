package com.api.apos.aplication.inventario.produccion.usecase;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.api.apos.aplication.inventario.produccion.dto.EjecutarProduccionRequest;
import com.api.apos.aplication.inventario.produccion.dto.RegistroProduccionDTO;
import com.api.apos.domain.catalogo.ingrediente.Ingrediente;
import com.api.apos.domain.catalogo.ingrediente.IngredienteRepository;
import com.api.apos.domain.catalogo.receta.Receta;
import com.api.apos.domain.catalogo.receta.RecetaRepository;
import com.api.apos.domain.catalogo.receta.errors.RecetaErrors;
import com.api.apos.domain.identidad.sucursal.Sucursal;
import com.api.apos.domain.identidad.sucursal.SucursalRepository;
import com.api.apos.domain.identidad.sucursal.errors.SucursalErrors;
import com.api.apos.domain.inventario.existencia.Existencia;
import com.api.apos.domain.inventario.existencia.ExistenciaRepository;
import com.api.apos.domain.inventario.existencia.enums.ConceptoMovimientoInventario;
import com.api.apos.domain.inventario.existencia.enums.TipoMovimientoInventario;
import com.api.apos.domain.inventario.existencia.errors.ExistenciaErrors;
import com.api.apos.domain.inventario.materiales.Material;
import com.api.apos.domain.inventario.movimiento.MovimientoInventario;
import com.api.apos.domain.inventario.movimiento.MovimientoInventarioRepository;
import com.api.apos.domain.inventario.produccion.RegistroProduccion;
import com.api.apos.domain.inventario.produccion.RegistroProduccionRepository;
import com.api.apos.middleware.AppException;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class EjecutarProduccionUseCase {

    private final RecetaRepository recetaRepository;
    private final IngredienteRepository ingredienteRepository;
    private final ExistenciaRepository existenciaRepository;
    private final SucursalRepository sucursalRepository;
    private final MovimientoInventarioRepository movimientoInventarioRepository;
    private final RegistroProduccionRepository registroProduccionRepository;

    @Transactional
    public RegistroProduccionDTO execute(Long sucursalId, Long recetaId, EjecutarProduccionRequest request) {
        double lotes = request.getCantidadLotes() != null ? request.getCantidadLotes() : 0.0;
        if (lotes <= 0.0) {
            throw new AppException(ExistenciaErrors.CANTIDAD_INVALIDA);
        }

        Sucursal sucursal = sucursalRepository.findById(sucursalId)
                .orElseThrow(() -> new AppException(SucursalErrors.SUCURSAL_NOT_FOUND));

        Receta receta = recetaRepository.findById(recetaId)
                .orElseThrow(() -> new AppException(RecetaErrors.RECETA_NOT_FOUND));

        Material materialProducido = receta.getMaterialProducido();
        if (materialProducido == null) {
            throw new AppException(RecetaErrors.MATERIAL_PRODUCIDO_REQUERIDO);
        }

        String notaLimpia = request.getNota() != null && !request.getNota().isBlank()
                ? request.getNota().trim()
                : null;

        List<Ingrediente> ingredientes = ingredienteRepository.findByRecetaId(recetaId);
        for (Ingrediente ingrediente : ingredientes) {
            double requerido = (ingrediente.getCantidad() != null ? ingrediente.getCantidad() : 0.0) * lotes;
            if (requerido <= 0.0) {
                continue;
            }
            Existencia existenciaIngrediente = existenciaRepository
                    .findBySucursalIdAndMaterialId(sucursalId, ingrediente.getMaterial().getId())
                    .orElseThrow(() -> new AppException(ExistenciaErrors.STOCK_INSUFICIENTE));

            double disponible = existenciaIngrediente.getCantidadDisponible() != null
                    ? existenciaIngrediente.getCantidadDisponible()
                    : 0.0;
            if (disponible < requerido) {
                throw new AppException(ExistenciaErrors.STOCK_INSUFICIENTE);
            }

            double resultante = disponible - requerido;
            existenciaIngrediente.setCantidadDisponible(resultante);
            existenciaRepository.save(existenciaIngrediente);

            movimientoInventarioRepository.save(MovimientoInventario.builder()
                    .sucursal(sucursal)
                    .material(ingrediente.getMaterial())
                    .tipoMovimiento(TipoMovimientoInventario.SALIDA)
                    .concepto(ConceptoMovimientoInventario.PRODUCCION)
                    .cantidad(requerido)
                    .stockAnterior(disponible)
                    .stockResultante(resultante)
                    .nota("Producción de " + receta.getNombre())
                    .build());
        }

        Existencia existenciaProducida = existenciaRepository
                .findBySucursalIdAndMaterialId(sucursalId, materialProducido.getId())
                .orElseGet(() -> Existencia.builder()
                        .sucursal(sucursal)
                        .material(materialProducido)
                        .cantidadDisponible(0.0)
                        .existenciaMinima(0.0)
                        .build());

        double stockAnteriorProducido = existenciaProducida.getCantidadDisponible() != null
                ? existenciaProducida.getCantidadDisponible()
                : 0.0;
        double stockResultanteProducido = stockAnteriorProducido + lotes;
        existenciaProducida.setCantidadDisponible(stockResultanteProducido);
        existenciaRepository.save(existenciaProducida);

        movimientoInventarioRepository.save(MovimientoInventario.builder()
                .sucursal(sucursal)
                .material(materialProducido)
                .tipoMovimiento(TipoMovimientoInventario.ENTRADA)
                .concepto(ConceptoMovimientoInventario.PRODUCCION)
                .cantidad(lotes)
                .stockAnterior(stockAnteriorProducido)
                .stockResultante(stockResultanteProducido)
                .nota(notaLimpia != null ? notaLimpia : "Producción de " + receta.getNombre())
                .build());

        BigDecimal costoUnitario = receta.getCostoTotal() != null ? receta.getCostoTotal() : BigDecimal.ZERO;
        BigDecimal costoEstimado = costoUnitario
                .multiply(BigDecimal.valueOf(lotes))
                .setScale(2, RoundingMode.HALF_UP);

        RegistroProduccion saved = registroProduccionRepository.save(RegistroProduccion.builder()
                .sucursal(sucursal)
                .receta(receta)
                .materialProducido(materialProducido)
                .cantidadLotes(lotes)
                .costoEstimado(costoEstimado)
                .nota(notaLimpia)
                .build());

        return RegistroProduccionDTO.builder()
                .id(saved.getId())
                .sucursalId(sucursal.getId())
                .recetaId(receta.getId())
                .recetaNombre(receta.getNombre())
                .materialProducidoId(materialProducido.getId())
                .materialProducidoNombre(materialProducido.getNombre())
                .unidadMedida(materialProducido.getUnidadMedida())
                .cantidadLotes(saved.getCantidadLotes())
                .costoEstimado(saved.getCostoEstimado())
                .nota(saved.getNota())
                .fecha(saved.getFecha())
                .build();
    }
}
