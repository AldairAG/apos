package com.api.apos.aplication.inventario.existencia.usecase;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.api.apos.domain.identidad.sucursal.Sucursal;
import com.api.apos.domain.identidad.sucursal.SucursalRepository;
import com.api.apos.domain.inventario.existencia.Existencia;
import com.api.apos.domain.inventario.existencia.ExistenciaRepository;
import com.api.apos.domain.inventario.materiales.Material;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class EnsureExistenciasForMaterialUseCase {

    private final ExistenciaRepository existenciaRepository;
    private final SucursalRepository sucursalRepository;

    @Transactional
    public void execute(Long empresaId, Material material) {
        if (empresaId == null || material == null || material.getId() == null) {
            return;
        }

        List<Sucursal> sucursales = sucursalRepository.findByEmpresaId(empresaId);
        for (Sucursal sucursal : sucursales) {
            if (!existenciaRepository.existsBySucursalIdAndMaterialId(sucursal.getId(), material.getId())) {
                Existencia existencia = Existencia.builder()
                        .sucursal(sucursal)
                        .material(material)
                        .cantidadDisponible(0.0)
                        .existenciaMinima(0.0)
                        .build();
                existenciaRepository.save(existencia);
            }
        }
    }
}
