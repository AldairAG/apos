package com.api.apos.aplication.inventario.produccion.dto;

import com.api.apos.domain.inventario.materiales.enums.UnidadMedida;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class IngredienteDisponibilidadDTO {

    private Long materialId;
    private String materialNombre;
    private UnidadMedida unidadMedida;
    private Double cantidadRequerida;
    private Double stockDisponible;
    private Boolean suficiente;
}
