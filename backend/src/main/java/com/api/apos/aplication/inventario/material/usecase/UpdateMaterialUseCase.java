package com.api.apos.aplication.inventario.material.usecase;

import java.math.BigDecimal;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.api.apos.aplication.inventario.material.MaterialMapper;
import com.api.apos.aplication.inventario.material.dto.MaterialDTO;
import com.api.apos.domain.inventario.materiales.Material;
import com.api.apos.domain.inventario.materiales.MaterialRepository;
import com.api.apos.domain.inventario.materiales.errors.MaterialErrors;
import com.api.apos.domain.sistema.categoria.Categoria;
import com.api.apos.domain.sistema.categoria.CategoriaRepository;
import com.api.apos.middleware.AppException;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class UpdateMaterialUseCase {

    private final MaterialRepository materialRepository;
    private final CategoriaRepository categoriaRepository;
    private final MaterialMapper materialMapper;

    @Transactional
    public MaterialDTO execute(Long id, MaterialDTO dto) {
        Material material = materialRepository.findById(id)
                .orElseThrow(() -> new AppException(MaterialErrors.MATERIAL_NOT_FOUND));

        if (dto.getCantidadPorUnidad() != null && dto.getCantidadPorUnidad() <= 0) {
            throw new AppException(MaterialErrors.CANTIDAD_INVALIDA);
        }
        if (dto.getPrecioPorUnidad() != null && dto.getPrecioPorUnidad().compareTo(BigDecimal.ZERO) < 0) {
            throw new AppException(MaterialErrors.PRECIO_INVALIDO);
        }

        Categoria categoria = dto.getCategoriaId() != null
                ? categoriaRepository.findById(dto.getCategoriaId()).orElse(null)
                : null;

        materialMapper.updateEntity(material, dto, categoria);
        Material saved = materialRepository.save(material);
        return MaterialMapper.toDto(saved);
    }
}
