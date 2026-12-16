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
public class UpdateExistenciaMinimaRequest {

    @NotNull(message = "La existencia mínima es obligatoria")
    private Double existenciaMinima;
}
