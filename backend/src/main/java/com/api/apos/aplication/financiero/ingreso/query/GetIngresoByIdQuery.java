package com.api.apos.aplication.financiero.ingreso.query;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.api.apos.aplication.financiero.ingreso.IngresoMapper;
import com.api.apos.aplication.financiero.ingreso.dto.IngresoDTO;
import com.api.apos.domain.financiero.ingreso.Ingreso;
import com.api.apos.domain.financiero.ingreso.IngresoRepository;
import com.api.apos.domain.financiero.ingreso.errors.IngresoErrors;
import com.api.apos.middleware.AppException;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class GetIngresoByIdQuery {

    private final IngresoRepository ingresoRepository;

    @Transactional(readOnly = true)
    public IngresoDTO execute(Long id) {
        Ingreso ingreso = ingresoRepository.findById(id)
                .orElseThrow(() -> new AppException(IngresoErrors.INGRESO_NOT_FOUND));
        return IngresoMapper.toDto(ingreso);
    }
}
