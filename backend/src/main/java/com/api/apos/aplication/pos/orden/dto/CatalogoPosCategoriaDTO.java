package com.api.apos.aplication.pos.orden.dto;

import java.util.List;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CatalogoPosCategoriaDTO {
    private Long categoriaId;
    private String categoria;
    private List<ProductoPosDTO> productos;
}
