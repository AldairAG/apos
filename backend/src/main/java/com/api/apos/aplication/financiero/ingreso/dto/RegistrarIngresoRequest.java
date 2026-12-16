package com.api.apos.aplication.financiero.ingreso.dto;

import java.math.BigDecimal;

import com.api.apos.domain.financiero.movimiento.enums.TipoIngreso;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class RegistrarIngresoRequest {

    @NotNull(message = "El tipo de ingreso es obligatorio")
    private TipoIngreso tipoIngreso;

    @NotNull(message = "El monto es obligatorio")
    @DecimalMin(value = "0.01", message = "El monto debe ser mayor a cero")
    private BigDecimal monto;

    private Long ventaId;

    private Long cajaId;

    private Long cuentaId;
}
