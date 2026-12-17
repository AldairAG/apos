package com.api.apos.aplication.catalogo.receta.usecase;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.api.apos.aplication.catalogo.receta.RecetaMapper;
import com.api.apos.aplication.catalogo.receta.dto.RecetaDTO;
import com.api.apos.domain.catalogo.ingrediente.Ingrediente;
import com.api.apos.domain.catalogo.ingrediente.IngredienteRepository;
import com.api.apos.domain.catalogo.receta.Receta;
import com.api.apos.domain.catalogo.receta.RecetaRepository;
import com.api.apos.domain.catalogo.receta.errors.RecetaErrors;
import com.api.apos.middleware.AppException;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class RecalcularCostoRecetaUseCase {

    private final RecetaRepository recetaRepository;
    private final IngredienteRepository ingredienteRepository;

    @Transactional
    public RecetaDTO execute(Long recetaId) {
        Receta receta = recetaRepository.findById(recetaId)
                .orElseThrow(() -> new AppException(RecetaErrors.RECETA_NOT_FOUND));

        List<Ingrediente> ingredientes = ingredienteRepository.findByRecetaId(recetaId);
        BigDecimal costo = BigDecimal.ZERO;
        for (Ingrediente ing : ingredientes) {
            if (ing.getMaterial() != null && ing.getMaterial().getPrecioUnitario() != null && ing.getCantidad() != null) {
                costo = costo.add(
                        ing.getMaterial().getPrecioUnitario().multiply(BigDecimal.valueOf(ing.getCantidad())));
            }
        }
        receta.setCostoTotal(costo.setScale(2, RoundingMode.HALF_UP));
        Receta saved = recetaRepository.save(receta);
        return RecetaMapper.toDto(saved);
    }
}
