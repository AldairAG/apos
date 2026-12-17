package com.api.apos.aplication.inventario.existencia.dto;

import java.time.LocalDateTime;

import com.api.apos.domain.inventario.existencia.enums.EstadoStock;
import com.api.apos.domain.inventario.materiales.enums.TipoMaterial;
import com.api.apos.domain.inventario.materiales.enums.UnidadMedida;

import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ExistenciaDTO {

    private Long id;

    private Double cantidadDisponible;

    private Double existenciaMinima;

    private EstadoStock estadoStock;

    private LocalDateTime updatedAt;

    @NotNull(message = "La sucursal es obligatoria")
    private Long sucursalId;

    @NotNull(message = "El material es obligatorio")
    private Long materialId;

    private String materialNombre;

    private String materialMarca;

    private UnidadMedida unidadMedida;

    private TipoMaterial tipoMaterial;
}
