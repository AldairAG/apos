package com.api.apos.aplication.catalogo.producto.dto;

import java.math.BigDecimal;
import java.util.List;

import com.api.apos.aplication.catalogo.ingrediente.dto.IngredienteDTO;

import jakarta.validation.Valid;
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
public class ProductoDTO {

    private Long id;

    @NotBlank(message = "El nombre del producto es obligatorio")
    private String nombre;

    @NotNull(message = "El precio es obligatorio")
    private BigDecimal precio;

    private BigDecimal costoProduccion;

    private BigDecimal margenGanancia;

    private BigDecimal markup;

    private BigDecimal aportacionGastosFijos;

    private Boolean disponible;

    @NotNull(message = "La empresa es obligatoria")
    private Long empresaId;

    private Long categoriaId;

    @Valid
    private List<IngredienteDTO> ingredientes;
}
