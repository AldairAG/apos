package com.api.apos.aplication.financiero.caja.dto;

import java.math.BigDecimal;

import jakarta.validation.constraints.DecimalMin;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class CerrarCajaRequest {

    @DecimalMin(value = "0.0", inclusive = true, message = "El efectivo contado no puede ser negativo")
    private BigDecimal efectivoContado;
}
