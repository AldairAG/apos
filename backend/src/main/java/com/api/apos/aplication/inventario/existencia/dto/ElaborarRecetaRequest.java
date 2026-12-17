package com.api.apos.aplication.inventario.existencia.dto;

import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ElaborarRecetaRequest {

    @NotNull(message = "La cantidad de lotes a elaborar es obligatoria")
    private Double cantidad;
}
