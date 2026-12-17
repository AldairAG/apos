package com.api.apos.aplication.pos.orden.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DetalleExtraRequest {

    @NotNull(message = "La opción es obligatoria")
    private Long opcionId;

    @NotNull(message = "La cantidad del extra es obligatoria")
    @Min(value = 1, message = "La cantidad del extra debe ser mayor a cero")
    private Integer cantidad;
}
