package com.api.apos.aplication.inventario.material;

import java.math.BigDecimal;
import java.math.RoundingMode;

import org.springframework.stereotype.Component;

import com.api.apos.aplication.inventario.material.dto.MaterialDTO;
import com.api.apos.domain.identidad.empresa.Empresa;
import com.api.apos.domain.inventario.materiales.Material;
import com.api.apos.domain.sistema.categoria.Categoria;

@Component
public class MaterialMapper {

    public static MaterialDTO toDto(Material material) {
        if (material == null) {
            return null;
        }
        return MaterialDTO.builder()
                .id(material.getId())
                .nombre(material.getNombre())
                .marca(material.getMarca())
                .proveedor(material.getProveedor())
                .cantidadPorUnidad(material.getCantidadPorUnidad())
                .precioPorUnidad(material.getPrecioPorUnidad())
                .precioUnitario(material.getPrecioUnitario())
                .descripcion(material.getDescripcion())
                .unidadMedida(material.getUnidadMedida())
                .tipoMaterial(material.getTipoMaterial())
                .empresaId(material.getEmpresa() != null ? material.getEmpresa().getId() : null)
                .categoriaId(material.getCategoria() != null ? material.getCategoria().getId() : null)
                .build();
    }

    public Material toEntity(MaterialDTO dto, Empresa empresa, Categoria categoria) {
        BigDecimal precioPorUnidad = dto.getPrecioPorUnidad() != null ? dto.getPrecioPorUnidad() : BigDecimal.ZERO;
        BigDecimal precioUnitario = calcularPrecioUnitario(dto.getPrecioUnitario(), precioPorUnidad, dto.getCantidadPorUnidad());

        return Material.builder()
                .nombre(dto.getNombre().trim())
                .marca(dto.getMarca() != null ? dto.getMarca().trim() : null)
                .proveedor(dto.getProveedor() != null ? dto.getProveedor().trim() : null)
                .cantidadPorUnidad(dto.getCantidadPorUnidad())
                .precioPorUnidad(precioPorUnidad)
                .precioUnitario(precioUnitario)
                .descripcion(dto.getDescripcion())
                .unidadMedida(dto.getUnidadMedida())
                .tipoMaterial(dto.getTipoMaterial())
                .empresa(empresa)
                .categoria(categoria)
                .build();
    }

    public void updateEntity(Material material, MaterialDTO dto, Categoria categoria) {
        BigDecimal precioPorUnidad = dto.getPrecioPorUnidad() != null ? dto.getPrecioPorUnidad() : material.getPrecioPorUnidad();
        Double cantidadPorUnidad = dto.getCantidadPorUnidad() != null ? dto.getCantidadPorUnidad() : material.getCantidadPorUnidad();
        BigDecimal precioUnitario = calcularPrecioUnitario(dto.getPrecioUnitario(), precioPorUnidad, cantidadPorUnidad);

        material.setNombre(dto.getNombre().trim());
        material.setMarca(dto.getMarca() != null ? dto.getMarca().trim() : null);
        material.setProveedor(dto.getProveedor() != null ? dto.getProveedor().trim() : null);
        material.setCantidadPorUnidad(cantidadPorUnidad);
        material.setPrecioPorUnidad(precioPorUnidad);
        material.setPrecioUnitario(precioUnitario);
        material.setDescripcion(dto.getDescripcion());
        material.setUnidadMedida(dto.getUnidadMedida());
        material.setTipoMaterial(dto.getTipoMaterial());
        material.setCategoria(categoria);
    }

    private BigDecimal calcularPrecioUnitario(BigDecimal precioUnitario, BigDecimal precioPorUnidad, Double cantidadPorUnidad) {
        if (precioUnitario != null) {
            return precioUnitario;
        }
        if (precioPorUnidad != null && cantidadPorUnidad != null && cantidadPorUnidad > 0) {
            return precioPorUnidad.divide(BigDecimal.valueOf(cantidadPorUnidad), 4, RoundingMode.HALF_UP);
        }
        return BigDecimal.ZERO;
    }
}
