package com.api.apos.aplication.financiero.caja.usecase;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.api.apos.domain.financiero.caja.Caja;
import com.api.apos.domain.financiero.caja.CajaRepository;
import com.api.apos.domain.financiero.caja.errors.CajaErrors;
import com.api.apos.middleware.AppException;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class DeleteCajaUseCase {

    private final CajaRepository cajaRepository;

    @Transactional
    public void execute(Long id) {
        Caja caja = cajaRepository.findById(id)
                .orElseThrow(() -> new AppException(CajaErrors.CAJA_NOT_FOUND));
        cajaRepository.delete(caja);
    }
}
