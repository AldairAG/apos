package com.api.apos.aplication.inventario.existencia.usecase;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.api.apos.aplication.inventario.existencia.ExistenciaMapper;
import com.api.apos.aplication.inventario.existencia.dto.ExistenciaDTO;
import com.api.apos.aplication.inventario.existencia.dto.UpdateExistenciaMinimaRequest;
import com.api.apos.domain.inventario.existencia.Existencia;
import com.api.apos.domain.inventario.existencia.ExistenciaRepository;
import com.api.apos.domain.inventario.existencia.errors.ExistenciaErrors;
import com.api.apos.middleware.AppException;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class UpdateExistenciaMinimaUseCase {

    private final ExistenciaRepository existenciaRepository;

    @Transactional
    public ExistenciaDTO execute(Long id, UpdateExistenciaMinimaRequest request) {
        if (request.getExistenciaMinima() == null || request.getExistenciaMinima() < 0) {
            throw new AppException(ExistenciaErrors.CANTIDAD_INVALIDA);
        }

        Existencia existencia = existenciaRepository.findById(id)
                .orElseThrow(() -> new AppException(ExistenciaErrors.EXISTENCIA_NOT_FOUND));

        existencia.setExistenciaMinima(request.getExistenciaMinima());
        Existencia saved = existenciaRepository.save(existencia);
        return ExistenciaMapper.toDto(saved);
    }
}
