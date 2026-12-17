package com.api.apos.aplication.inventario.material.dto;

import java.math.BigDecimal;

import com.api.apos.domain.inventario.materiales.enums.TipoMaterial;
import com.api.apos.domain.inventario.materiales.enums.UnidadMedida;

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
public class MaterialDTO {

    private Long id;

    @NotBlank(message = "El nombre del material es obligatorio")
    private String nombre;

    private String marca;

    private String proveedor;

    private Double cantidadPorUnidad;

    private BigDecimal precioPorUnidad;

    private BigDecimal precioUnitario;

    private String descripcion;

    private UnidadMedida unidadMedida;

    private TipoMaterial tipoMaterial;

    @NotNull(message = "La empresa es obligatoria")
    private Long empresaId;

    private Long categoriaId;
}
