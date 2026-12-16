package com.api.apos.aplication.catalogo.ingrediente.usecase;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.api.apos.aplication.catalogo.ingrediente.IngredienteMapper;
import com.api.apos.aplication.catalogo.ingrediente.dto.IngredienteDTO;
import com.api.apos.aplication.catalogo.producto.usecase.RecalcularCostoProductoUseCase;
import com.api.apos.aplication.catalogo.receta.usecase.RecalcularCostoRecetaUseCase;
import com.api.apos.domain.catalogo.ingrediente.Ingrediente;
import com.api.apos.domain.catalogo.ingrediente.IngredienteRepository;
import com.api.apos.domain.catalogo.ingrediente.errors.IngredienteErrors;
import com.api.apos.domain.inventario.materiales.Material;
import com.api.apos.domain.inventario.materiales.MaterialRepository;
import com.api.apos.domain.inventario.materiales.errors.MaterialErrors;
import com.api.apos.middleware.AppException;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class UpdateIngredienteUseCase {

    private final IngredienteRepository ingredienteRepository;
    private final MaterialRepository materialRepository;
    private final RecalcularCostoProductoUseCase recalcularCostoProductoUseCase;
    private final RecalcularCostoRecetaUseCase recalcularCostoRecetaUseCase;

    @Transactional
    public IngredienteDTO execute(Long id, IngredienteDTO dto) {
        if (dto.getCantidad() == null || dto.getCantidad() <= 0) {
            throw new AppException(IngredienteErrors.CANTIDAD_INVALIDA);
        }

        Ingrediente ingrediente = ingredienteRepository.findById(id)
                .orElseThrow(() -> new AppException(IngredienteErrors.INGREDIENTE_NOT_FOUND));

        if (dto.getMaterialId() != null) {
            Material material = materialRepository.findById(dto.getMaterialId())
                    .orElseThrow(() -> new AppException(MaterialErrors.MATERIAL_NOT_FOUND));
            ingrediente.setMaterial(material);
        }

        ingrediente.setCantidad(dto.getCantidad());
        Ingrediente saved = ingredienteRepository.save(ingrediente);

        if (saved.getProducto() != null) {
            recalcularCostoProductoUseCase.execute(saved.getProducto().getId());
        } else if (saved.getReceta() != null) {
            recalcularCostoRecetaUseCase.execute(saved.getReceta().getId());
        }

        return IngredienteMapper.toDto(saved);
    }
}
