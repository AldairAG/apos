package com.api.apos.aplication.catalogo.modificador.usecase;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.api.apos.domain.catalogo.modificador.Modificador;
import com.api.apos.domain.catalogo.modificador.ModificadorRepository;
import com.api.apos.domain.catalogo.modificador.errors.ModificadorErrors;
import com.api.apos.middleware.AppException;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class DeleteModificadorUseCase {

    private final ModificadorRepository modificadorRepository;

    @Transactional
    public void execute(Long id) {
        Modificador modificador = modificadorRepository.findById(id)
                .orElseThrow(() -> new AppException(ModificadorErrors.MODIFICADOR_NOT_FOUND));
        modificadorRepository.delete(modificador);
    }
}
