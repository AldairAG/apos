package com.api.apos.aplication.catalogo.ingrediente.usecase;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.api.apos.aplication.catalogo.producto.usecase.RecalcularCostoProductoUseCase;
import com.api.apos.aplication.catalogo.receta.usecase.RecalcularCostoRecetaUseCase;
import com.api.apos.domain.catalogo.ingrediente.Ingrediente;
import com.api.apos.domain.catalogo.ingrediente.IngredienteRepository;
import com.api.apos.domain.catalogo.ingrediente.errors.IngredienteErrors;
import com.api.apos.middleware.AppException;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class DeleteIngredienteUseCase {

    private final IngredienteRepository ingredienteRepository;
    private final RecalcularCostoProductoUseCase recalcularCostoProductoUseCase;
    private final RecalcularCostoRecetaUseCase recalcularCostoRecetaUseCase;

    @Transactional
    public void execute(Long id) {
        Ingrediente ingrediente = ingredienteRepository.findById(id)
                .orElseThrow(() -> new AppException(IngredienteErrors.INGREDIENTE_NOT_FOUND));

        Long productoId = ingrediente.getProducto() != null ? ingrediente.getProducto().getId() : null;
        Long recetaId = ingrediente.getReceta() != null ? ingrediente.getReceta().getId() : null;

        ingredienteRepository.delete(ingrediente);

        if (productoId != null) {
            recalcularCostoProductoUseCase.execute(productoId);
        } else if (recetaId != null) {
            recalcularCostoRecetaUseCase.execute(recetaId);
        }
    }
}
