package com.api.apos.aplication.financiero.cuenta.usecase;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.api.apos.aplication.financiero.cuenta.CuentaMapper;
import com.api.apos.aplication.financiero.cuenta.dto.CuentaDTO;
import com.api.apos.domain.financiero.cuenta.Cuenta;
import com.api.apos.domain.financiero.cuenta.CuentaRepository;
import com.api.apos.domain.financiero.cuenta.errors.CuentaErrors;
import com.api.apos.middleware.AppException;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class UpdateCuentaUseCase {

    private final CuentaRepository cuentaRepository;
    private final CuentaMapper cuentaMapper;

    @Transactional
    public CuentaDTO execute(Long id, CuentaDTO dto) {
        Cuenta cuenta = cuentaRepository.findById(id)
                .orElseThrow(() -> new AppException(CuentaErrors.CUENTA_NOT_FOUND));

        cuentaMapper.updateEntity(cuenta, dto);
        Cuenta saved = cuentaRepository.save(cuenta);
        return CuentaMapper.toDto(saved);
    }
}
