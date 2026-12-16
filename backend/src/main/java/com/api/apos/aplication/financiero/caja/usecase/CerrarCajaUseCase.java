package com.api.apos.aplication.financiero.caja.usecase;

import java.math.BigDecimal;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.api.apos.aplication.financiero.caja.dto.CerrarCajaRequest;
import com.api.apos.aplication.financiero.corte_caja.CorteCajaMapper;
import com.api.apos.aplication.financiero.corte_caja.dto.CorteCajaDTO;
import com.api.apos.domain.financiero.caja.Caja;
import com.api.apos.domain.financiero.caja.CajaRepository;
import com.api.apos.domain.financiero.caja.errors.CajaErrors;
import com.api.apos.domain.financiero.corte_caja.CorteCaja;
import com.api.apos.middleware.AppException;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class CerrarCajaUseCase {

    private final CajaRepository cajaRepository;

    @Transactional
    public CorteCajaDTO execute(Long cajaId) {
        return execute(cajaId, null);
    }

    @Transactional
    public CorteCajaDTO execute(Long cajaId, CerrarCajaRequest request) {
        Caja caja = cajaRepository.findById(cajaId)
                .orElseThrow(() -> new AppException(CajaErrors.CAJA_NOT_FOUND));

        BigDecimal efectivoContado = request != null ? request.getEfectivoContado() : null;
        CorteCaja corteCerrado = caja.cerrarCaja(efectivoContado);
        cajaRepository.save(caja);
        return CorteCajaMapper.toDto(corteCerrado);
    }
}
