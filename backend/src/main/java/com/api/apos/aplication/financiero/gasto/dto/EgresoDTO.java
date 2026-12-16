package com.api.apos.aplication.financiero.gasto.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import com.api.apos.domain.financiero.movimiento.enums.TipoEgreso;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class EgresoDTO {
    private Long id;
    private TipoEgreso tipoEgreso;
    private Long materialId;
    private Long categoriaId;
    private BigDecimal monto;
    private Long corteCajaId;
    private Long cuentaId;
    private LocalDateTime createdAt;
}
