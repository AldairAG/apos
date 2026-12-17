package com.api.apos.aplication.financiero.caja.query;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.api.apos.aplication.financiero.caja.CajaMapper;
import com.api.apos.aplication.financiero.caja.dto.CajaDTO;
import com.api.apos.domain.financiero.caja.Caja;
import com.api.apos.domain.financiero.caja.CajaRepository;
import com.api.apos.domain.financiero.caja.errors.CajaErrors;
import com.api.apos.middleware.AppException;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class GetCajaByIdQuery {

    private final CajaRepository cajaRepository;

    @Transactional(readOnly = true)
    public CajaDTO execute(Long id) {
        Caja caja = cajaRepository.findById(id)
                .orElseThrow(() -> new AppException(CajaErrors.CAJA_NOT_FOUND));
        return CajaMapper.toDto(caja);
    }
}
