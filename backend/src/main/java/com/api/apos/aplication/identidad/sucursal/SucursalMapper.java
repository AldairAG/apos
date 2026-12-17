package com.api.apos.aplication.identidad.sucursal;

import org.springframework.stereotype.Component;

import com.api.apos.aplication.identidad.sucursal.dto.SucursalDTO;
import com.api.apos.domain.identidad.empresa.Empresa;
import com.api.apos.domain.identidad.sucursal.Sucursal;

@Component
public class SucursalMapper {

    public static SucursalDTO toDto(Sucursal sucursal) {
        if (sucursal == null) {
            return null;
        }
        return SucursalDTO.builder()
                .id(sucursal.getId())
                .nombre(sucursal.getNombre())
                .empresaId(sucursal.getEmpresa() != null ? sucursal.getEmpresa().getId() : null)
                .build();
    }

    public static Sucursal toEntity(SucursalDTO dto, Empresa empresa) {
        return Sucursal.builder()
                .nombre(dto.getNombre().trim())
                .empresa(empresa)
                .build();
    }

    public void updateEntity(Sucursal sucursal, SucursalDTO dto, Empresa empresa) {
        sucursal.setNombre(dto.getNombre().trim());
        if (empresa != null) {
            sucursal.setEmpresa(empresa);
        }
    }
}
