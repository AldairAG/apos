package com.api.apos.aplication.catalogo.ingrediente.query;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.api.apos.aplication.catalogo.ingrediente.IngredienteMapper;
import com.api.apos.aplication.catalogo.ingrediente.dto.IngredienteDTO;
import com.api.apos.domain.catalogo.ingrediente.Ingrediente;
import com.api.apos.domain.catalogo.ingrediente.IngredienteRepository;
import com.api.apos.domain.catalogo.ingrediente.errors.IngredienteErrors;
import com.api.apos.middleware.AppException;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class GetIngredienteByIdQuery {

    private final IngredienteRepository ingredienteRepository;

    @Transactional(readOnly = true)
    public IngredienteDTO execute(Long id) {
        Ingrediente ingrediente = ingredienteRepository.findById(id)
                .orElseThrow(() -> new AppException(IngredienteErrors.INGREDIENTE_NOT_FOUND));
        return IngredienteMapper.toDto(ingrediente);
    }
}
