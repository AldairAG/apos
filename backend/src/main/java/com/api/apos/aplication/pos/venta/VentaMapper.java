package com.api.apos.aplication.pos.venta;

import com.api.apos.aplication.pos.venta.dto.VentaDTO;
import com.api.apos.domain.pos.venta.Venta;

public final class VentaMapper {

    private VentaMapper() {
    }

    public static VentaDTO toDto(Venta venta) {
        if (venta == null) {
            return null;
        }
        return VentaDTO.builder()
                .id(venta.getId())
                .ordenId(venta.getOrden() != null ? venta.getOrden().getId() : null)
                .sucursalId(venta.getSucursal() != null ? venta.getSucursal().getId() : null)
                .corteCajaId(venta.getCorteCaja() != null ? venta.getCorteCaja().getId() : null)
                .usuarioId(venta.getUsuario() != null ? venta.getUsuario().getId() : null)
                .subtotal(venta.getSubtotal())
                .descuento(venta.getDescuento())
                .impuestos(venta.getImpuestos())
                .total(venta.getTotal())
                .estadoPago(venta.getEstadoPago())
                .fechaVenta(venta.getFechaVenta())
                .build();
    }
}
