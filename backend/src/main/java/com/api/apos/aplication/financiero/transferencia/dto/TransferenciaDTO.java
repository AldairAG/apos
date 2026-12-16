package com.api.apos.aplication.financiero.transferencia.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class TransferenciaDTO {
    private Long id;
    private BigDecimal monto;
    private Long cuentaOrigenId;
    private Long cuentaDestinoId;
    private Long corteCajaOrigenId;
    private LocalDateTime createdAt;
}
