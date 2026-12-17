package com.api.apos.aplication.pos.orden.usecase;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.api.apos.aplication.pos.orden.OrdenInventarioService;
import com.api.apos.aplication.pos.orden.OrdenMapper;
import com.api.apos.aplication.pos.orden.dto.DetalleExtraRequest;
import com.api.apos.aplication.pos.orden.dto.DetalleOrdenRequest;
import com.api.apos.aplication.pos.orden.dto.OrdenDTO;
import com.api.apos.aplication.pos.orden.dto.UpdateOrdenRequest;
import com.api.apos.domain.catalogo.modificador.opcion.Opcion;
import com.api.apos.domain.catalogo.modificador.opcion.OpcionRepository;
import com.api.apos.domain.catalogo.modificador.opcion.errors.OpcionErrors;
import com.api.apos.domain.catalogo.producto.Producto;
import com.api.apos.domain.catalogo.producto.ProductoRepository;
import com.api.apos.domain.catalogo.producto.errors.ProductoErrors;
import com.api.apos.domain.pos.detalle_extra.DetalleExtra;
import com.api.apos.domain.pos.detalle_extra.DetalleExtraRepository;
import com.api.apos.domain.pos.detalle_orden.DetalleOrden;
import com.api.apos.domain.pos.detalle_orden.DetalleOrdenRepository;
import com.api.apos.domain.pos.mesa.Mesa;
import com.api.apos.domain.pos.mesa.MesaRepository;
import com.api.apos.domain.pos.mesa.enums.EstadoMesa;
import com.api.apos.domain.pos.mesa.errors.MesaErrors;
import com.api.apos.domain.pos.orden.Orden;
import com.api.apos.domain.pos.orden.OrdenRepository;
import com.api.apos.domain.pos.orden.enums.EstadoOrden;
import com.api.apos.domain.pos.orden.enums.TipoOrden;
import com.api.apos.domain.pos.orden.errors.OrdenErrors;
import com.api.apos.middleware.AppException;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class UpdateOrdenUseCase {

    private final OrdenRepository ordenRepository;
    private final DetalleOrdenRepository detalleOrdenRepository;
    private final DetalleExtraRepository detalleExtraRepository;
    private final MesaRepository mesaRepository;
    private final ProductoRepository productoRepository;
    private final OpcionRepository opcionRepository;
    private final OrdenInventarioService ordenInventarioService;

    @Transactional
    public OrdenDTO execute(Long id, UpdateOrdenRequest request) {
        if (request.getDetalles() == null || request.getDetalles().isEmpty()) {
            throw new AppException(OrdenErrors.ORDEN_SIN_DETALLES);
        }

        Orden orden = ordenRepository.findById(id)
                .orElseThrow(() -> new AppException(OrdenErrors.ORDEN_NOT_FOUND));

        if (orden.getEstado() == EstadoOrden.COBRADA) {
            throw new AppException(OrdenErrors.ORDEN_YA_COBRADA);
        }
        if (orden.getEstado() == EstadoOrden.CANCELADA) {
            throw new AppException(OrdenErrors.ORDEN_YA_CANCELADA);
        }

        List<DetalleOrden> detallesAnteriores = detalleOrdenRepository.findByOrdenId(orden.getId());
        for (DetalleOrden det : detallesAnteriores) {
            det.setExtras(detalleExtraRepository.findByDetalleOrdenId(det.getId()));
        }
        Map<Long, Double> consumoAnterior = ordenInventarioService.calcularConsumo(detallesAnteriores);

        // Actualizar mesa si cambió
        Mesa mesaAnterior = orden.getMesa();
        Mesa mesaNueva = null;
        if (request.getTipo() == TipoOrden.EN_MESA) {
            if (request.getMesaId() == null) {
                throw new AppException(OrdenErrors.MESA_REQUERIDA_EN_MESA);
            }
            mesaNueva = mesaRepository.findById(request.getMesaId())
                    .orElseThrow(() -> new AppException(MesaErrors.MESA_NOT_FOUND));
        } else if (request.getMesaId() != null) {
            mesaNueva = mesaRepository.findById(request.getMesaId())
                    .orElseThrow(() -> new AppException(MesaErrors.MESA_NOT_FOUND));
        }

        if (mesaAnterior != null && (mesaNueva == null || !mesaAnterior.getId().equals(mesaNueva.getId()))) {
            mesaAnterior.setEstado(EstadoMesa.LIBRE);
            mesaRepository.save(mesaAnterior);
        }
        if (mesaNueva != null && request.getTipo() == TipoOrden.EN_MESA) {
            mesaNueva.setEstado(EstadoMesa.OCUPADA);
            mesaRepository.save(mesaNueva);
        }

        BigDecimal descuento = request.getDescuento() != null ? request.getDescuento() : BigDecimal.ZERO;
        if (descuento.compareTo(BigDecimal.ZERO) < 0) {
            throw new AppException(OrdenErrors.DESCUENTO_INVALIDO);
        }

        // Eliminar extras y detalles anteriores
        if (!detallesAnteriores.isEmpty()) {
            List<Long> detalleIds = detallesAnteriores.stream().map(DetalleOrden::getId).toList();
            detalleExtraRepository.deleteByDetalleOrdenIdIn(detalleIds);
            detalleOrdenRepository.deleteByOrdenId(orden.getId());
        }

        BigDecimal subtotalOrden = BigDecimal.ZERO;
        List<DetalleOrden> detallesNuevos = new ArrayList<>();

        for (DetalleOrdenRequest detalleReq : request.getDetalles()) {
            if (detalleReq.getCantidad() == null || detalleReq.getCantidad() <= 0) {
                throw new AppException(OrdenErrors.CANTIDAD_INVALIDA);
            }

            Producto producto = productoRepository.findById(detalleReq.getProductoId())
                    .orElseThrow(() -> new AppException(ProductoErrors.PRODUCTO_NOT_FOUND));

            if (Boolean.FALSE.equals(producto.getDisponible())) {
                throw new AppException(OrdenErrors.PRODUCTO_NO_DISPONIBLE);
            }

            BigDecimal precioUnitario = producto.getPrecio() != null ? producto.getPrecio() : BigDecimal.ZERO;
            BigDecimal extrasPorUnidad = BigDecimal.ZERO;
            List<DetalleExtra> extrasPendientes = new ArrayList<>();

            if (detalleReq.getExtras() != null) {
                for (DetalleExtraRequest extraReq : detalleReq.getExtras()) {
                    if (extraReq.getCantidad() == null || extraReq.getCantidad() <= 0) {
                        throw new AppException(OrdenErrors.CANTIDAD_INVALIDA);
                    }
                    Opcion opcion = opcionRepository.findById(extraReq.getOpcionId())
                            .orElseThrow(() -> new AppException(OpcionErrors.OPCION_NOT_FOUND));

                    BigDecimal precioExtra = opcion.getPrecio() != null ? opcion.getPrecio() : BigDecimal.ZERO;
                    BigDecimal subtotalExtra = precioExtra
                            .multiply(BigDecimal.valueOf(extraReq.getCantidad()))
                            .setScale(2, RoundingMode.HALF_UP);
                    extrasPorUnidad = extrasPorUnidad.add(subtotalExtra);

                    extrasPendientes.add(DetalleExtra.builder()
                            .opcion(opcion)
                            .cantidad(extraReq.getCantidad())
                            .precioUnitario(precioExtra.setScale(2, RoundingMode.HALF_UP))
                            .subtotal(subtotalExtra)
                            .build());
                }
            }

            BigDecimal subtotalDetalle = precioUnitario.add(extrasPorUnidad)
                    .multiply(BigDecimal.valueOf(detalleReq.getCantidad()))
                    .setScale(2, RoundingMode.HALF_UP);

            DetalleOrden detalle = DetalleOrden.builder()
                    .orden(orden)
                    .producto(producto)
                    .cantidad(detalleReq.getCantidad())
                    .precioUnitario(precioUnitario.setScale(2, RoundingMode.HALF_UP))
                    .subtotal(subtotalDetalle)
                    .notas(detalleReq.getNotas() != null && !detalleReq.getNotas().isBlank()
                            ? detalleReq.getNotas().trim()
                            : null)
                    .build();
            detalle = detalleOrdenRepository.save(detalle);

            List<DetalleExtra> extrasGuardados = new ArrayList<>();
            for (DetalleExtra extra : extrasPendientes) {
                extra.setDetalleOrden(detalle);
                extrasGuardados.add(detalleExtraRepository.save(extra));
            }
            detalle.setExtras(extrasGuardados);
            detallesNuevos.add(detalle);
            subtotalOrden = subtotalOrden.add(subtotalDetalle);
        }

        if (descuento.compareTo(subtotalOrden) > 0) {
            throw new AppException(OrdenErrors.DESCUENTO_INVALIDO);
        }

        orden.setMesa(mesaNueva);
        orden.setTipo(request.getTipo());
        orden.setSubtotal(subtotalOrden.setScale(2, RoundingMode.HALF_UP));
        orden.setDescuento(descuento.setScale(2, RoundingMode.HALF_UP));
        orden.setTotal(subtotalOrden.subtract(descuento).setScale(2, RoundingMode.HALF_UP));
        orden.setDetalles(detallesNuevos);
        orden = ordenRepository.save(orden);

        Map<Long, Double> consumoNuevo = ordenInventarioService.calcularConsumo(detallesNuevos);
        ordenInventarioService.aplicarDeltaInventario(
                orden.getSucursal(),
                consumoAnterior,
                consumoNuevo,
                "Edición Orden #" + orden.getId()
        );

        return OrdenMapper.toDto(orden);
    }
}
