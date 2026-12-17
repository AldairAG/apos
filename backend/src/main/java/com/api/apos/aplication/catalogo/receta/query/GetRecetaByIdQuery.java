package com.api.apos.aplication.catalogo.receta.query;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.api.apos.aplication.catalogo.receta.RecetaMapper;
import com.api.apos.aplication.catalogo.receta.dto.RecetaDTO;
import com.api.apos.domain.catalogo.receta.Receta;
import com.api.apos.domain.catalogo.receta.RecetaRepository;
import com.api.apos.domain.catalogo.receta.errors.RecetaErrors;
import com.api.apos.middleware.AppException;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class GetRecetaByIdQuery {

    private final RecetaRepository recetaRepository;

    @Transactional(readOnly = true)
    public RecetaDTO execute(Long id) {
        Receta receta = recetaRepository.findById(id)
                .orElseThrow(() -> new AppException(RecetaErrors.RECETA_NOT_FOUND));
        return RecetaMapper.toDto(receta);
    }
}
