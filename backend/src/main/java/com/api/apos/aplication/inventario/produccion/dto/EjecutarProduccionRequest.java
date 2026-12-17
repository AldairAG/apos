package com.api.apos.aplication.inventario.produccion.dto;

import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class EjecutarProduccionRequest {

    @NotNull(message = "La cantidad de lotes es obligatoria")
    private Double cantidadLotes;

    private String nota;
}
