package com.api.apos.aplication.inventario.produccion.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import com.api.apos.domain.inventario.materiales.enums.UnidadMedida;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RegistroProduccionDTO {

    private Long id;
    private Long sucursalId;
    private Long recetaId;
    private String recetaNombre;
    private Long materialProducidoId;
    private String materialProducidoNombre;
    private UnidadMedida unidadMedida;
    private Double cantidadLotes;
    private BigDecimal costoEstimado;
    private String nota;
    private LocalDateTime fecha;
}
