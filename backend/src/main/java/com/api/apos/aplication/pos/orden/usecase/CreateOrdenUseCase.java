package com.api.apos.aplication.pos.orden.usecase;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Map;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.api.apos.aplication.pos.orden.OrdenInventarioService;
import com.api.apos.aplication.pos.orden.OrdenMapper;
import com.api.apos.aplication.pos.orden.dto.CreateOrdenRequest;
import com.api.apos.aplication.pos.orden.dto.DetalleExtraRequest;
import com.api.apos.aplication.pos.orden.dto.DetalleOrdenRequest;
import com.api.apos.aplication.pos.orden.dto.OrdenDTO;
import com.api.apos.domain.catalogo.modificador.opcion.Opcion;
import com.api.apos.domain.catalogo.modificador.opcion.OpcionRepository;
import com.api.apos.domain.catalogo.modificador.opcion.errors.OpcionErrors;
import com.api.apos.domain.catalogo.producto.Producto;
import com.api.apos.domain.catalogo.producto.ProductoRepository;
import com.api.apos.domain.catalogo.producto.errors.ProductoErrors;
import com.api.apos.domain.identidad.auth.AuthService;
import com.api.apos.domain.identidad.sucursal.Sucursal;
import com.api.apos.domain.identidad.sucursal.SucursalRepository;
import com.api.apos.domain.identidad.sucursal.errors.SucursalErrors;
import com.api.apos.domain.identidad.usuario.Usuario;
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
public class CreateOrdenUseCase {

    private final OrdenRepository ordenRepository;
    private final DetalleOrdenRepository detalleOrdenRepository;
    private final DetalleExtraRepository detalleExtraRepository;
    private final SucursalRepository sucursalRepository;
    private final MesaRepository mesaRepository;
    private final ProductoRepository productoRepository;
    private final OpcionRepository opcionRepository;
    private final AuthService authService;
    private final OrdenInventarioService ordenInventarioService;

    @Transactional
    public OrdenDTO execute(CreateOrdenRequest request) {
        if (request.getDetalles() == null || request.getDetalles().isEmpty()) {
            throw new AppException(OrdenErrors.ORDEN_SIN_DETALLES);
        }

        Sucursal sucursal = sucursalRepository.findById(request.getSucursalId())
                .orElseThrow(() -> new AppException(SucursalErrors.SUCURSAL_NOT_FOUND));

        Usuario usuario = authService.getCurrentUser();

        Mesa mesa = null;
        if (request.getTipo() == TipoOrden.EN_MESA) {
            if (request.getMesaId() == null) {
                throw new AppException(OrdenErrors.MESA_REQUERIDA_EN_MESA);
            }
            mesa = mesaRepository.findById(request.getMesaId())
                    .orElseThrow(() -> new AppException(MesaErrors.MESA_NOT_FOUND));
            mesa.setEstado(EstadoMesa.OCUPADA);
            mesaRepository.save(mesa);
        } else if (request.getMesaId() != null) {
            mesa = mesaRepository.findById(request.getMesaId())
                    .orElseThrow(() -> new AppException(MesaErrors.MESA_NOT_FOUND));
        }

        BigDecimal descuento = request.getDescuento() != null ? request.getDescuento() : BigDecimal.ZERO;
        if (descuento.compareTo(BigDecimal.ZERO) < 0) {
            throw new AppException(OrdenErrors.DESCUENTO_INVALIDO);
        }

        Orden orden = Orden.builder()
                .sucursal(sucursal)
                .mesa(mesa)
                .usuario(usuario)
                .tipo(request.getTipo())
                .estado(EstadoOrden.PENDIENTE)
                .subtotal(BigDecimal.ZERO)
                .descuento(descuento.setScale(2, RoundingMode.HALF_UP))
                .total(BigDecimal.ZERO)
                .build();
        orden = ordenRepository.save(orden);

        BigDecimal subtotalOrden = BigDecimal.ZERO;
        List<DetalleOrden> detallesGuardados = new ArrayList<>();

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
            detallesGuardados.add(detalle);
            subtotalOrden = subtotalOrden.add(subtotalDetalle);
        }

        if (descuento.compareTo(subtotalOrden) > 0) {
            throw new AppException(OrdenErrors.DESCUENTO_INVALIDO);
        }

        orden.setSubtotal(subtotalOrden.setScale(2, RoundingMode.HALF_UP));
        orden.setDescuento(descuento.setScale(2, RoundingMode.HALF_UP));
        orden.setTotal(subtotalOrden.subtract(descuento).setScale(2, RoundingMode.HALF_UP));
        orden.setDetalles(detallesGuardados);
        orden = ordenRepository.save(orden);

        Map<Long, Double> consumoNuevo = ordenInventarioService.calcularConsumo(detallesGuardados);
        ordenInventarioService.aplicarDeltaInventario(
                sucursal,
                Collections.emptyMap(),
                consumoNuevo,
                "Orden #" + orden.getId()
        );

        return OrdenMapper.toDto(orden);
    }
}
