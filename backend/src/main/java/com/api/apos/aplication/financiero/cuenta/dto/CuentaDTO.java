package com.api.apos.aplication.financiero.cuenta.dto;

import java.math.BigDecimal;

import com.api.apos.domain.financiero.cuenta.enums.TipoCuenta;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class CuentaDTO {
    private Long id;

    @NotBlank(message = "El nombre de la cuenta es obligatorio")
    private String nombre;

    @NotNull(message = "El tipo de cuenta es obligatorio")
    private TipoCuenta tipo;

    private BigDecimal saldo;

    private Boolean cuentaDestino;

    @NotNull(message = "La empresa es obligatoria")
    private Long empresaId;
}
