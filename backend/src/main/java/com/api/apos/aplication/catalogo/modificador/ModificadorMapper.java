package com.api.apos.aplication.catalogo.modificador;

import java.util.ArrayList;
import java.util.List;

import org.springframework.stereotype.Component;

import com.api.apos.aplication.catalogo.modificador.dto.ModificadorDTO;
import com.api.apos.domain.catalogo.modificador.Modificador;
import com.api.apos.domain.catalogo.producto.Producto;
import com.api.apos.domain.identidad.empresa.Empresa;

@Component
public class ModificadorMapper {

    public static ModificadorDTO toDto(Modificador modificador) {
        if (modificador == null) {
            return null;
        }
        List<Long> productoIds = modificador.getProductos() != null
                ? modificador.getProductos().stream().map(Producto::getId).toList()
                : new ArrayList<>();

        return ModificadorDTO.builder()
                .id(modificador.getId())
                .nombre(modificador.getNombre())
                .empresaId(modificador.getEmpresa() != null ? modificador.getEmpresa().getId() : null)
                .productoIds(productoIds)
                .build();
    }

    public Modificador toEntity(ModificadorDTO dto, Empresa empresa) {
        return Modificador.builder()
                .nombre(dto.getNombre().trim())
                .empresa(empresa)
                .build();
    }

    public void updateEntity(Modificador modificador, ModificadorDTO dto) {
        modificador.setNombre(dto.getNombre().trim());
    }
}
