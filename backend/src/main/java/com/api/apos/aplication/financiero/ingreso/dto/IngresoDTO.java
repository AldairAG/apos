package com.api.apos.aplication.financiero.ingreso.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import com.api.apos.domain.financiero.movimiento.enums.TipoIngreso;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class IngresoDTO {
    private Long id;
    private TipoIngreso tipoIngreso;
    private Long ventaId;
    private BigDecimal monto;
    private Long corteCajaId;
    private Long cuentaId;
    private LocalDateTime createdAt;
}
