package com.api.apos.aplication.inventario.existencia.dto;

import java.time.LocalDateTime;

import com.api.apos.domain.inventario.existencia.enums.ConceptoMovimientoInventario;
import com.api.apos.domain.inventario.existencia.enums.TipoMovimientoInventario;
import com.api.apos.domain.inventario.materiales.enums.UnidadMedida;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MovimientoInventarioDTO {

    private Long id;
    private Long sucursalId;
    private Long materialId;
    private String materialNombre;
    private UnidadMedida unidadMedida;
    private TipoMovimientoInventario tipoMovimiento;
    private ConceptoMovimientoInventario concepto;
    private Double cantidad;
    private Double stockAnterior;
    private Double stockResultante;
    private String nota;
    private LocalDateTime fecha;
}
