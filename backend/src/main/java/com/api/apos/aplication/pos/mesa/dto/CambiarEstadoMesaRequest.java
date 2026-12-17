package com.api.apos.aplication.pos.mesa.dto;

import com.api.apos.domain.pos.mesa.enums.EstadoMesa;

import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CambiarEstadoMesaRequest {

    @NotNull(message = "El estado de la mesa es obligatorio")
    private EstadoMesa estado;
}
