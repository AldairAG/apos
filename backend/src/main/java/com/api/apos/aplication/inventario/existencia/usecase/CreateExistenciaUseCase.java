package com.api.apos.aplication.inventario.existencia.usecase;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.api.apos.aplication.inventario.existencia.ExistenciaMapper;
import com.api.apos.aplication.inventario.existencia.dto.ExistenciaDTO;
import com.api.apos.domain.identidad.sucursal.Sucursal;
import com.api.apos.domain.identidad.sucursal.SucursalRepository;
import com.api.apos.domain.identidad.sucursal.errors.SucursalErrors;
import com.api.apos.domain.inventario.existencia.Existencia;
import com.api.apos.domain.inventario.existencia.ExistenciaRepository;
import com.api.apos.domain.inventario.existencia.errors.ExistenciaErrors;
import com.api.apos.domain.inventario.materiales.Material;
import com.api.apos.domain.inventario.materiales.MaterialRepository;
import com.api.apos.domain.inventario.materiales.errors.MaterialErrors;
import com.api.apos.middleware.AppException;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class CreateExistenciaUseCase {

    private final ExistenciaRepository existenciaRepository;
    private final SucursalRepository sucursalRepository;
    private final MaterialRepository materialRepository;
    private final ExistenciaMapper existenciaMapper;

    @Transactional
    public ExistenciaDTO execute(ExistenciaDTO dto) {
        if (existenciaRepository.existsBySucursalIdAndMaterialId(dto.getSucursalId(), dto.getMaterialId())) {
            throw new AppException(ExistenciaErrors.EXISTENCIA_DUPLICADA);
        }

        Sucursal sucursal = sucursalRepository.findById(dto.getSucursalId())
                .orElseThrow(() -> new AppException(SucursalErrors.SUCURSAL_NOT_FOUND));

        Material material = materialRepository.findById(dto.getMaterialId())
                .orElseThrow(() -> new AppException(MaterialErrors.MATERIAL_NOT_FOUND));

        Existencia existencia = existenciaMapper.toEntity(dto, sucursal, material);
        Existencia saved = existenciaRepository.save(existencia);
        return ExistenciaMapper.toDto(saved);
    }
}
