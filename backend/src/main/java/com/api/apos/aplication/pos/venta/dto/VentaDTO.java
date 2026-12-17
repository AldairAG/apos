package com.api.apos.aplication.pos.venta.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import com.api.apos.domain.pos.venta.enums.EstadoPago;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class VentaDTO {
    private Long id;
    private Long ordenId;
    private Long sucursalId;
    private Long corteCajaId;
    private Long usuarioId;
    private BigDecimal subtotal;
    private BigDecimal descuento;
    private BigDecimal impuestos;
    private BigDecimal total;
    private EstadoPago estadoPago;
    private LocalDateTime fechaVenta;
}
