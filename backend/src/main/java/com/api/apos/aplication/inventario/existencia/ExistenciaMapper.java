package com.api.apos.aplication.inventario.existencia;

import org.springframework.stereotype.Component;

import com.api.apos.aplication.inventario.existencia.dto.ExistenciaDTO;
import com.api.apos.domain.identidad.sucursal.Sucursal;
import com.api.apos.domain.inventario.existencia.Existencia;
import com.api.apos.domain.inventario.materiales.Material;

@Component
public class ExistenciaMapper {

    public static ExistenciaDTO toDto(Existencia existencia) {
        if (existencia == null) {
            return null;
        }
        return ExistenciaDTO.builder()
                .id(existencia.getId())
                .cantidadDisponible(existencia.getCantidadDisponible())
                .existenciaMinima(existencia.getExistenciaMinima())
                .estadoStock(existencia.calcularEstadoStock())
                .updatedAt(existencia.getUpdatedAt())
                .sucursalId(existencia.getSucursal() != null ? existencia.getSucursal().getId() : null)
                .materialId(existencia.getMaterial() != null ? existencia.getMaterial().getId() : null)
                .materialNombre(existencia.getMaterial() != null ? existencia.getMaterial().getNombre() : null)
                .materialMarca(existencia.getMaterial() != null ? existencia.getMaterial().getMarca() : null)
                .unidadMedida(existencia.getMaterial() != null ? existencia.getMaterial().getUnidadMedida() : null)
                .tipoMaterial(existencia.getMaterial() != null ? existencia.getMaterial().getTipoMaterial() : null)
                .build();
    }

    public Existencia toEntity(ExistenciaDTO dto, Sucursal sucursal, Material material) {
        return Existencia.builder()
                .cantidadDisponible(dto.getCantidadDisponible() != null ? dto.getCantidadDisponible() : 0.0)
                .existenciaMinima(dto.getExistenciaMinima() != null ? dto.getExistenciaMinima() : 0.0)
                .sucursal(sucursal)
                .material(material)
                .build();
    }
}
