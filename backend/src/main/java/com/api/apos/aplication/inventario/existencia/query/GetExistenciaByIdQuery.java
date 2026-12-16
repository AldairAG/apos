package com.api.apos.aplication.inventario.existencia.query;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.api.apos.aplication.inventario.existencia.ExistenciaMapper;
import com.api.apos.aplication.inventario.existencia.dto.ExistenciaDTO;
import com.api.apos.domain.inventario.existencia.Existencia;
import com.api.apos.domain.inventario.existencia.ExistenciaRepository;
import com.api.apos.domain.inventario.existencia.errors.ExistenciaErrors;
import com.api.apos.middleware.AppException;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class GetExistenciaByIdQuery {

    private final ExistenciaRepository existenciaRepository;

    @Transactional(readOnly = true)
    public ExistenciaDTO execute(Long id) {
        Existencia existencia = existenciaRepository.findById(id)
                .orElseThrow(() -> new AppException(ExistenciaErrors.EXISTENCIA_NOT_FOUND));
        return ExistenciaMapper.toDto(existencia);
    }
}
