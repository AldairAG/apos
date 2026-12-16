package com.api.apos.aplication.catalogo.receta;

import java.math.BigDecimal;
import java.util.ArrayList;

import org.springframework.stereotype.Component;

import com.api.apos.aplication.catalogo.receta.dto.RecetaDTO;
import com.api.apos.domain.catalogo.receta.Receta;
import com.api.apos.domain.identidad.empresa.Empresa;
import com.api.apos.domain.inventario.materiales.Material;

@Component
public class RecetaMapper {

    public static RecetaDTO toDto(Receta receta) {
        if (receta == null) {
            return null;
        }
        return RecetaDTO.builder()
                .id(receta.getId())
                .nombre(receta.getNombre())
                .descripcion(receta.getDescripcion())
                .tiempoPreparacion(receta.getTiempoPreparacion())
                .costoTotal(receta.getCostoTotal())
                .materialProducidoId(receta.getMaterialProducido() != null ? receta.getMaterialProducido().getId() : null)
                .materialProducidoNombre(receta.getMaterialProducido() != null ? receta.getMaterialProducido().getNombre() : null)
                .procedimientos(receta.getProcedimientos() != null ? new ArrayList<>(receta.getProcedimientos()) : new ArrayList<>())
                .empresaId(receta.getEmpresa() != null ? receta.getEmpresa().getId() : null)
                .build();
    }

    public Receta toEntity(RecetaDTO dto, Empresa empresa, Material materialProducido) {
        return Receta.builder()
                .nombre(dto.getNombre().trim())
                .descripcion(dto.getDescripcion())
                .tiempoPreparacion(dto.getTiempoPreparacion())
                .costoTotal(dto.getCostoTotal() != null ? dto.getCostoTotal() : BigDecimal.ZERO)
                .materialProducido(materialProducido)
                .procedimientos(dto.getProcedimientos() != null ? new ArrayList<>(dto.getProcedimientos()) : new ArrayList<>())
                .empresa(empresa)
                .build();
    }

    public void updateEntity(Receta receta, RecetaDTO dto, Material materialProducido) {
        receta.setNombre(dto.getNombre().trim());
        receta.setDescripcion(dto.getDescripcion());
        receta.setTiempoPreparacion(dto.getTiempoPreparacion());
        if (dto.getCostoTotal() != null) {
            receta.setCostoTotal(dto.getCostoTotal());
        }
        receta.setMaterialProducido(materialProducido);
        if (dto.getProcedimientos() != null) {
            receta.setProcedimientos(new ArrayList<>(dto.getProcedimientos()));
        }
    }
}
