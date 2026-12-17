package com.api.apos.aplication.financiero.gasto.query;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.api.apos.aplication.financiero.gasto.EgresoMapper;
import com.api.apos.aplication.financiero.gasto.dto.EgresoDTO;
import com.api.apos.domain.financiero.gasto.Egreso;
import com.api.apos.domain.financiero.gasto.EgresoRepository;
import com.api.apos.domain.financiero.gasto.errors.EgresoErrors;
import com.api.apos.middleware.AppException;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class GetEgresoByIdQuery {

    private final EgresoRepository egresoRepository;

    @Transactional(readOnly = true)
    public EgresoDTO execute(Long id) {
        Egreso egreso = egresoRepository.findById(id)
                .orElseThrow(() -> new AppException(EgresoErrors.EGRESO_NOT_FOUND));
        return EgresoMapper.toDto(egreso);
    }
}
