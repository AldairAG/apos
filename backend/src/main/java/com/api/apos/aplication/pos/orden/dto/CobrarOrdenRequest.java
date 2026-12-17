package com.api.apos.aplication.pos.orden.dto;

import java.math.BigDecimal;

import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CobrarOrdenRequest {

    @NotNull(message = "La caja es obligatoria para cobrar la orden")
    private Long cajaId;

    private Long cuentaId;

    private BigDecimal descuento;

    private BigDecimal impuestos;
}
