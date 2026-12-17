package com.api.apos.aplication.inventario.existencia.dto;

import com.api.apos.domain.inventario.existencia.enums.ConceptoMovimientoInventario;
import com.api.apos.domain.inventario.existencia.enums.TipoMovimientoInventario;

import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AjustarExistenciaRequest {

    @NotNull(message = "El tipo de movimiento es obligatorio")
    private TipoMovimientoInventario tipoMovimiento;

    private ConceptoMovimientoInventario concepto;

    @NotNull(message = "La cantidad es obligatoria")
    private Double cantidad;

    private String nota;
}
