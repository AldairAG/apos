package com.api.apos.aplication.catalogo.receta.dto;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RecetaDTO {

    private Long id;

    @NotBlank(message = "El nombre de la receta es obligatorio")
    private String nombre;

    private String descripcion;

    private Double tiempoPreparacion;

    private BigDecimal costoTotal;

    private Long materialProducidoId;

    private String materialProducidoNombre;

    @Builder.Default
    private List<String> procedimientos = new ArrayList<>();

    @NotNull(message = "La empresa es obligatoria")
    private Long empresaId;
}
