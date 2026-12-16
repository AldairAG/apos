package com.api.apos.aplication.catalogo.opcion;

import java.math.BigDecimal;

import org.springframework.stereotype.Component;

import com.api.apos.aplication.catalogo.opcion.dto.OpcionDTO;
import com.api.apos.domain.catalogo.modificador.Modificador;
import com.api.apos.domain.catalogo.modificador.opcion.Opcion;
import com.api.apos.domain.inventario.materiales.Material;

@Component
public class OpcionMapper {

    public static OpcionDTO toDto(Opcion opcion) {
        if (opcion == null) {
            return null;
        }
        return OpcionDTO.builder()
                .id(opcion.getId())
                .modificadorId(opcion.getModificador() != null ? opcion.getModificador().getId() : null)
                .materialId(opcion.getMaterial() != null ? opcion.getMaterial().getId() : null)
                .nombre(opcion.getNombre())
                .precio(opcion.getPrecio())
                .costo(opcion.getCosto())
                .maximo(opcion.getMaximo())
                .build();
    }

    public Opcion toEntity(OpcionDTO dto, Modificador modificador, Material material) {
        return Opcion.builder()
                .modificador(modificador)
                .material(material)
                .nombre(dto.getNombre().trim())
                .precio(dto.getPrecio())
                .costo(dto.getCosto() != null ? dto.getCosto() : BigDecimal.ZERO)
                .maximo(dto.getMaximo())
                .build();
    }

    public void updateEntity(Opcion opcion, OpcionDTO dto, Material material) {
        opcion.setNombre(dto.getNombre().trim());
        opcion.setPrecio(dto.getPrecio());
        if (dto.getCosto() != null) {
            opcion.setCosto(dto.getCosto());
        }
        opcion.setMaximo(dto.getMaximo());
        opcion.setMaterial(material);
    }
}
