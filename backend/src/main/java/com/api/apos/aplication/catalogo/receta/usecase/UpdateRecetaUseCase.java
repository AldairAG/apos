package com.api.apos.aplication.catalogo.receta.usecase;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.api.apos.aplication.catalogo.receta.RecetaMapper;
import com.api.apos.aplication.catalogo.receta.dto.RecetaDTO;
import com.api.apos.domain.catalogo.receta.Receta;
import com.api.apos.domain.catalogo.receta.RecetaRepository;
import com.api.apos.domain.catalogo.receta.errors.RecetaErrors;
import com.api.apos.domain.inventario.materiales.Material;
import com.api.apos.domain.inventario.materiales.MaterialRepository;
import com.api.apos.domain.inventario.materiales.errors.MaterialErrors;
import com.api.apos.middleware.AppException;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class UpdateRecetaUseCase {

    private final RecetaRepository recetaRepository;
    private final MaterialRepository materialRepository;
    private final RecetaMapper recetaMapper;

    @Transactional
    public RecetaDTO execute(Long id, RecetaDTO dto) {
        Receta receta = recetaRepository.findById(id)
                .orElseThrow(() -> new AppException(RecetaErrors.RECETA_NOT_FOUND));

        Material materialProducido = dto.getMaterialProducidoId() != null
                ? materialRepository.findById(dto.getMaterialProducidoId())
                        .orElseThrow(() -> new AppException(MaterialErrors.MATERIAL_NOT_FOUND))
                : null;

        recetaMapper.updateEntity(receta, dto, materialProducido);
        Receta saved = recetaRepository.save(receta);
        return RecetaMapper.toDto(saved);
    }
}
