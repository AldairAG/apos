package com.api.apos.aplication.catalogo.opcion.query;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.api.apos.aplication.catalogo.opcion.OpcionMapper;
import com.api.apos.aplication.catalogo.opcion.dto.OpcionDTO;
import com.api.apos.domain.catalogo.modificador.opcion.Opcion;
import com.api.apos.domain.catalogo.modificador.opcion.OpcionRepository;
import com.api.apos.domain.catalogo.modificador.opcion.errors.OpcionErrors;
import com.api.apos.middleware.AppException;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class GetOpcionByIdQuery {

    private final OpcionRepository opcionRepository;

    @Transactional(readOnly = true)
    public OpcionDTO execute(Long id) {
        Opcion opcion = opcionRepository.findById(id)
                .orElseThrow(() -> new AppException(OpcionErrors.OPCION_NOT_FOUND));
        return OpcionMapper.toDto(opcion);
    }
}
