package com.api.apos.aplication.inventario.material.usecase;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.api.apos.domain.inventario.materiales.Material;
import com.api.apos.domain.inventario.materiales.MaterialRepository;
import com.api.apos.domain.inventario.materiales.errors.MaterialErrors;
import com.api.apos.middleware.AppException;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class DeleteMaterialUseCase {

    private final MaterialRepository materialRepository;

    @Transactional
    public void execute(Long id) {
        Material material = materialRepository.findById(id)
                .orElseThrow(() -> new AppException(MaterialErrors.MATERIAL_NOT_FOUND));
        materialRepository.delete(material);
    }
}
