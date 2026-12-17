package com.api.apos.aplication.catalogo.receta.usecase;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.api.apos.domain.catalogo.receta.Receta;
import com.api.apos.domain.catalogo.receta.RecetaRepository;
import com.api.apos.domain.catalogo.receta.errors.RecetaErrors;
import com.api.apos.middleware.AppException;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class DeleteRecetaUseCase {

    private final RecetaRepository recetaRepository;

    @Transactional
    public void execute(Long id) {
        Receta receta = recetaRepository.findById(id)
                .orElseThrow(() -> new AppException(RecetaErrors.RECETA_NOT_FOUND));
        recetaRepository.delete(receta);
    }
}
