package com.api.apos.aplication.financiero.corte_caja.query;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.api.apos.aplication.financiero.corte_caja.CorteCajaMapper;
import com.api.apos.aplication.financiero.corte_caja.dto.CorteCajaDTO;
import com.api.apos.domain.financiero.corte_caja.CorteCaja;
import com.api.apos.domain.financiero.corte_caja.CorteCajaRepository;
import com.api.apos.domain.financiero.corte_caja.errors.CorteCajaErrors;
import com.api.apos.middleware.AppException;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class GetCorteActualByCajaQuery {

    private final CorteCajaRepository corteCajaRepository;

    @Transactional(readOnly = true)
    public CorteCajaDTO execute(Long cajaId) {
        CorteCaja corte = corteCajaRepository.findByCajaIdAndFechaCierreIsNull(cajaId)
                .orElseThrow(() -> new AppException(CorteCajaErrors.SIN_CORTE_ACTIVO));
        return CorteCajaMapper.toDto(corte);
    }
}
