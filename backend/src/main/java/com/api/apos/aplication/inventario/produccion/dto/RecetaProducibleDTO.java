package com.api.apos.aplication.inventario.produccion.dto;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

import com.api.apos.domain.inventario.materiales.enums.UnidadMedida;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RecetaProducibleDTO {

    private Long recetaId;
    private String recetaNombre;
    private String descripcion;
    private Double tiempoPreparacion;
    private BigDecimal costoTotal;
    private Long materialProducidoId;
    private String materialProducidoNombre;
    private UnidadMedida unidadMedida;
    private Double stockActualProducido;
    private Double maximoElaborable;

    @Builder.Default
    private List<IngredienteDisponibilidadDTO> ingredientes = new ArrayList<>();
}
