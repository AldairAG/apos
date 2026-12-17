package com.api.apos.aplication.pos.orden.dto;

import java.math.BigDecimal;
import java.util.List;

import com.api.apos.domain.pos.orden.enums.TipoOrden;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CreateOrdenRequest {

    @NotNull(message = "La sucursal es obligatoria")
    private Long sucursalId;

    private Long mesaId;

    @NotNull(message = "El tipo de orden es obligatorio")
    private TipoOrden tipo;

    private BigDecimal descuento;

    @Valid
    @NotEmpty(message = "La orden debe contener al menos un producto")
    private List<DetalleOrdenRequest> detalles;
}
