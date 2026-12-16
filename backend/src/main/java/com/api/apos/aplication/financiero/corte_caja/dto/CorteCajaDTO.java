package com.api.apos.aplication.financiero.corte_caja.dto;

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
public class CorteCajaDTO {
    private Long id;
    private Long cajaId;
    private BigDecimal saldoInicial;
    private BigDecimal saldoTotal;
    private BigDecimal efectivoContado;
    private BigDecimal diferencia;
    private BigDecimal gastosTotales;
    private BigDecimal ventasTotales;
    private BigDecimal egresosTotales;
    private BigDecimal ingresosTotales;
    private LocalDateTime fechaApertura;
    private LocalDateTime fechaCierre;
}
