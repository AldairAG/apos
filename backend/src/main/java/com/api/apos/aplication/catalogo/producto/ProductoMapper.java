package com.api.apos.aplication.catalogo.producto;

import java.math.BigDecimal;

import org.springframework.stereotype.Component;

import com.api.apos.aplication.catalogo.producto.dto.ProductoDTO;
import com.api.apos.domain.catalogo.producto.Producto;
import com.api.apos.domain.identidad.empresa.Empresa;
import com.api.apos.domain.sistema.categoria.Categoria;

@Component
public class ProductoMapper {

    public static ProductoDTO toDto(Producto producto) {
        if (producto == null) {
            return null;
        }
        return ProductoDTO.builder()
                .id(producto.getId())
                .nombre(producto.getNombre())
                .precio(producto.getPrecio())
                .costoProduccion(producto.getCostoProduccion())
                .margenGanancia(producto.getMargenGanancia())
                .markup(producto.getMarkup())
                .aportacionGastosFijos(producto.getAportacionGastosFijos())
                .disponible(producto.getDisponible())
                .empresaId(producto.getEmpresa() != null ? producto.getEmpresa().getId() : null)
                .categoriaId(producto.getCategoria() != null ? producto.getCategoria().getId() : null)
                .build();
    }

    public Producto toEntity(ProductoDTO dto, Empresa empresa, Categoria categoria) {
        return Producto.builder()
                .nombre(dto.getNombre().trim())
                .precio(dto.getPrecio())
                .costoProduccion(dto.getCostoProduccion() != null ? dto.getCostoProduccion() : BigDecimal.ZERO)
                .margenGanancia(dto.getMargenGanancia() != null ? dto.getMargenGanancia() : BigDecimal.ZERO)
                .markup(dto.getMarkup() != null ? dto.getMarkup() : BigDecimal.ZERO)
                .aportacionGastosFijos(dto.getAportacionGastosFijos() != null ? dto.getAportacionGastosFijos() : BigDecimal.ZERO)
                .disponible(dto.getDisponible() != null ? dto.getDisponible() : Boolean.TRUE)
                .empresa(empresa)
                .categoria(categoria)
                .build();
    }

    public void updateEntity(Producto producto, ProductoDTO dto, Categoria categoria) {
        producto.setNombre(dto.getNombre().trim());
        producto.setPrecio(dto.getPrecio());
        if (dto.getCostoProduccion() != null) {
            producto.setCostoProduccion(dto.getCostoProduccion());
        }
        if (dto.getMargenGanancia() != null) {
            producto.setMargenGanancia(dto.getMargenGanancia());
        }
        if (dto.getMarkup() != null) {
            producto.setMarkup(dto.getMarkup());
        }
        if (dto.getAportacionGastosFijos() != null) {
            producto.setAportacionGastosFijos(dto.getAportacionGastosFijos());
        }
        if (dto.getDisponible() != null) {
            producto.setDisponible(dto.getDisponible());
        }
        producto.setCategoria(categoria);
    }
}
