package com.api.apos.aplication.financiero.gasto.dto;

import java.math.BigDecimal;

import com.api.apos.domain.financiero.movimiento.enums.TipoEgreso;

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
public class RegistrarEgresoRequest {

    @NotNull(message = "El tipo de egreso es obligatorio")
    private TipoEgreso tipoEgreso;

    @NotNull(message = "El monto es obligatorio")
    @DecimalMin(value = "0.01", message = "El monto debe ser mayor a cero")
    private BigDecimal monto;

    private Long materialId;

    private Long categoriaId;

    private Long cajaId;

    private Long cuentaId;
}
