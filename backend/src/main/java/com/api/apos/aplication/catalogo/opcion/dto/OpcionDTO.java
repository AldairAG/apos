package com.api.apos.aplication.catalogo.opcion.dto;

import java.math.BigDecimal;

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
public class OpcionDTO {

    private Long id;

    @NotNull(message = "El modificador es obligatorio")
    private Long modificadorId;

    private Long materialId;

    @NotBlank(message = "El nombre de la opción es obligatorio")
    private String nombre;

    @NotNull(message = "El precio es obligatorio")
    private BigDecimal precio;

    private BigDecimal costo;

    private Integer maximo;
}
