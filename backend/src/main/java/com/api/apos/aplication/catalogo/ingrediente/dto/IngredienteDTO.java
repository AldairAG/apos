package com.api.apos.aplication.catalogo.ingrediente.dto;

import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class IngredienteDTO {

    private Long id;

    @NotNull(message = "La cantidad es obligatoria")
    private Double cantidad;

    @NotNull(message = "El material es obligatorio")
    private Long materialId;

    private String materialNombre;

    private Long productoId;

    private Long recetaId;
}
