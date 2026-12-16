package com.api.apos.aplication.inventario.material.query;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.api.apos.aplication.inventario.material.MaterialMapper;
import com.api.apos.aplication.inventario.material.dto.MaterialDTO;
import com.api.apos.domain.inventario.materiales.Material;
import com.api.apos.domain.inventario.materiales.MaterialRepository;
import com.api.apos.domain.inventario.materiales.errors.MaterialErrors;
import com.api.apos.middleware.AppException;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class GetMaterialByIdQuery {

    private final MaterialRepository materialRepository;

    @Transactional(readOnly = true)
    public MaterialDTO execute(Long id) {
        Material material = materialRepository.findById(id)
                .orElseThrow(() -> new AppException(MaterialErrors.MATERIAL_NOT_FOUND));
        return MaterialMapper.toDto(material);
    }
}
