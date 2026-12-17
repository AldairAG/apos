package com.api.apos.aplication.catalogo.ingrediente;

import org.springframework.stereotype.Component;

import com.api.apos.aplication.catalogo.ingrediente.dto.IngredienteDTO;
import com.api.apos.domain.catalogo.ingrediente.Ingrediente;
import com.api.apos.domain.catalogo.producto.Producto;
import com.api.apos.domain.catalogo.receta.Receta;
import com.api.apos.domain.inventario.materiales.Material;

@Component
public class IngredienteMapper {

    public static IngredienteDTO toDto(Ingrediente ingrediente) {
        if (ingrediente == null) {
            return null;
        }
        return IngredienteDTO.builder()
                .id(ingrediente.getId())
                .cantidad(ingrediente.getCantidad())
                .materialId(ingrediente.getMaterial() != null ? ingrediente.getMaterial().getId() : null)
                .materialNombre(ingrediente.getMaterial() != null ? ingrediente.getMaterial().getNombre() : null)
                .productoId(ingrediente.getProducto() != null ? ingrediente.getProducto().getId() : null)
                .recetaId(ingrediente.getReceta() != null ? ingrediente.getReceta().getId() : null)
                .build();
    }

    public Ingrediente toEntity(IngredienteDTO dto, Material material, Producto producto, Receta receta) {
        return Ingrediente.builder()
                .cantidad(dto.getCantidad())
                .material(material)
                .producto(producto)
                .receta(receta)
                .build();
    }
}
