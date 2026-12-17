package com.api.apos.aplication.financiero.caja.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import com.api.apos.aplication.financiero.corte_caja.dto.CorteCajaDTO;
import com.api.apos.domain.financiero.caja.enums.EstadoCaja;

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
public class CajaDTO {
    private Long id;

    @NotBlank(message = "El nombre de la caja es obligatorio")
    private String nombre;

    private BigDecimal saldo;

    private BigDecimal saldoAnterior;

    private LocalDateTime closedAt;

    private LocalDateTime updateAt;

    private EstadoCaja estadoCaja;

    @NotNull(message = "La sucursal es obligatoria")
    private Long sucursalId;

    private CorteCajaDTO corteActual;
}
