package com.api.apos.aplication.identidad.empresa;

import java.util.Collections;
import java.util.List;

import org.springframework.stereotype.Component;

import com.api.apos.aplication.financiero.cuenta.CuentaMapper;
import com.api.apos.aplication.financiero.cuenta.dto.CuentaDTO;
import com.api.apos.aplication.identidad.empresa.dto.EmpresaDTO;
import com.api.apos.aplication.identidad.sucursal.SucursalMapper;
import com.api.apos.aplication.identidad.sucursal.dto.SucursalDTO;
import com.api.apos.domain.identidad.empresa.Empresa;

import lombok.RequiredArgsConstructor;

@Component
@RequiredArgsConstructor
public class EmpresaMapper {


    public static EmpresaDTO toDto(Empresa empresa) {
        if (empresa == null) {
            return null;
        }
        List<SucursalDTO> sucursales = empresa.getSucursales() != null
                ? empresa.getSucursales().stream().map(SucursalMapper::toDto).toList()
                : Collections.emptyList();

        List<CuentaDTO> cuentas = empresa.getCuentas() != null
                ? empresa.getCuentas().stream().map(CuentaMapper::toDto).toList()
                : Collections.emptyList();

        return EmpresaDTO.builder()
                .id(empresa.getId())
                .nombre(empresa.getNombre())
                .codigo(empresa.getCodigo())
                .sucursales(sucursales)
                .cuentas(cuentas)
                .build();
    }

    public Empresa toEntity(EmpresaDTO dto) {
        return Empresa.builder()
                .nombre(dto.getNombre().trim())
                .build();
    }

    public void updateEntity(Empresa empresa, EmpresaDTO dto) {
        empresa.setNombre(dto.getNombre().trim());
    }
}
