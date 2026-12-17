package com.api.apos.aplication.catalogo.modificador.dto;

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
public class ModificadorDTO {

    private Long id;

    @NotBlank(message = "El nombre del modificador es obligatorio")
    private String nombre;

    @NotNull(message = "La empresa es obligatoria")
    private Long empresaId;

    @Builder.Default
    private List<Long> productoIds = new ArrayList<>();
}
