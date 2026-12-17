package com.api.apos.aplication.pos.orden;

import java.util.Collections;
import java.util.List;

import com.api.apos.aplication.pos.orden.dto.DetalleExtraDTO;
import com.api.apos.aplication.pos.orden.dto.DetalleOrdenDTO;
import com.api.apos.aplication.pos.orden.dto.OrdenDTO;
import com.api.apos.domain.pos.detalle_extra.DetalleExtra;
import com.api.apos.domain.pos.detalle_orden.DetalleOrden;
import com.api.apos.domain.pos.orden.Orden;

public final class OrdenMapper {

    private OrdenMapper() {
    }

    public static OrdenDTO toDto(Orden orden) {
        if (orden == null) {
            return null;
        }

        List<DetalleOrdenDTO> detalles = orden.getDetalles() != null
                ? orden.getDetalles().stream().map(OrdenMapper::toDetalleDto).toList()
                : Collections.emptyList();

        return OrdenDTO.builder()
                .id(orden.getId())
                .sucursalId(orden.getSucursal() != null ? orden.getSucursal().getId() : null)
                .mesaId(orden.getMesa() != null ? orden.getMesa().getId() : null)
                .mesaNombre(orden.getMesa() != null ? orden.getMesa().getNombre() : null)
                .usuarioId(orden.getUsuario() != null ? orden.getUsuario().getId() : null)
                .ventaId(orden.getVenta() != null ? orden.getVenta().getId() : null)
                .tipo(orden.getTipo())
                .estado(orden.getEstado())
                .subtotal(orden.getSubtotal())
                .descuento(orden.getDescuento())
                .total(orden.getTotal())
                .createdAt(orden.getCreatedAt())
                .updatedAt(orden.getUpdatedAt())
                .detalles(detalles)
                .build();
    }

    public static DetalleOrdenDTO toDetalleDto(DetalleOrden detalle) {
        if (detalle == null) {
            return null;
        }

        List<DetalleExtraDTO> extras = detalle.getExtras() != null
                ? detalle.getExtras().stream().map(OrdenMapper::toExtraDto).toList()
                : Collections.emptyList();

        return DetalleOrdenDTO.builder()
                .id(detalle.getId())
                .productoId(detalle.getProducto() != null ? detalle.getProducto().getId() : null)
                .productoNombre(detalle.getProducto() != null ? detalle.getProducto().getNombre() : null)
                .cantidad(detalle.getCantidad())
                .precioUnitario(detalle.getPrecioUnitario())
                .subtotal(detalle.getSubtotal())
                .notas(detalle.getNotas())
                .extras(extras)
                .build();
    }

    public static DetalleExtraDTO toExtraDto(DetalleExtra extra) {
        if (extra == null) {
            return null;
        }

        return DetalleExtraDTO.builder()
                .id(extra.getId())
                .opcionId(extra.getOpcion() != null ? extra.getOpcion().getId() : null)
                .opcionNombre(extra.getOpcion() != null ? extra.getOpcion().getNombre() : null)
                .cantidad(extra.getCantidad())
                .precioUnitario(extra.getPrecioUnitario())
                .subtotal(extra.getSubtotal())
                .build();
    }
}
