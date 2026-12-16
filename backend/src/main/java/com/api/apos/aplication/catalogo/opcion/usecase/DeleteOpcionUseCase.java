package com.api.apos.aplication.catalogo.opcion.usecase;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.api.apos.domain.catalogo.modificador.opcion.Opcion;
import com.api.apos.domain.catalogo.modificador.opcion.OpcionRepository;
import com.api.apos.domain.catalogo.modificador.opcion.errors.OpcionErrors;
import com.api.apos.middleware.AppException;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class DeleteOpcionUseCase {

    private final OpcionRepository opcionRepository;

    @Transactional
    public void execute(Long id) {
        Opcion opcion = opcionRepository.findById(id)
                .orElseThrow(() -> new AppException(OpcionErrors.OPCION_NOT_FOUND));
        opcionRepository.delete(opcion);
    }
}
