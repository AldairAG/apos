package com.api.apos.aplication.financiero.caja.usecase;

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
public class UpdateCajaUseCase {

    private final CajaRepository cajaRepository;
    private final CajaMapper cajaMapper;

    @Transactional
    public CajaDTO execute(Long id, CajaDTO dto) {
        Caja caja = cajaRepository.findById(id)
                .orElseThrow(() -> new AppException(CajaErrors.CAJA_NOT_FOUND));

        cajaMapper.updateEntity(caja, dto);
        Caja saved = cajaRepository.save(caja);
        return CajaMapper.toDto(saved);
    }
}
