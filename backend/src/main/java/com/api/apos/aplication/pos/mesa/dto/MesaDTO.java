package com.api.apos.aplication.pos.mesa.dto;

import java.math.BigDecimal;

import com.api.apos.domain.pos.mesa.enums.EstadoMesa;
import com.api.apos.domain.pos.orden.enums.EstadoOrden;

import jakarta.validation.constraints.Min;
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
public class MesaDTO {

    private Long id;

    @NotNull(message = "La sucursal es obligatoria")
    private Long sucursalId;

    @NotNull(message = "El número de mesa es obligatorio")
    @Min(value = 1, message = "El número de mesa debe ser mayor a cero")
    private Integer numero;

    @NotBlank(message = "El nombre de la mesa es obligatorio")
    private String nombre;

    private EstadoMesa estado;

    private Long ordenActualId;
    private EstadoOrden ordenActualEstado;
    private BigDecimal ordenActualTotal;
}
