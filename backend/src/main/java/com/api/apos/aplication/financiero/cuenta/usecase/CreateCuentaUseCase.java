package com.api.apos.aplication.financiero.cuenta.usecase;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.api.apos.aplication.financiero.cuenta.CuentaMapper;
import com.api.apos.aplication.financiero.cuenta.dto.CuentaDTO;
import com.api.apos.domain.financiero.cuenta.Cuenta;
import com.api.apos.domain.financiero.cuenta.CuentaRepository;
import com.api.apos.domain.identidad.empresa.Empresa;
import com.api.apos.domain.identidad.empresa.EmpresaRepository;
import com.api.apos.domain.identidad.empresa.errors.EmpresaErrors;
import com.api.apos.middleware.AppException;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class CreateCuentaUseCase {

    private final CuentaRepository cuentaRepository;
    private final EmpresaRepository empresaRepository;
    private final CuentaMapper cuentaMapper;

    @Transactional
    public CuentaDTO execute(CuentaDTO dto) {
        Empresa empresa = empresaRepository.findById(dto.getEmpresaId())
                .orElseThrow(() -> new AppException(EmpresaErrors.EMPRESA_NOT_FOUND));

        Cuenta cuenta = cuentaMapper.toEntity(dto, empresa);
        Cuenta saved = cuentaRepository.save(cuenta);
        return CuentaMapper.toDto(saved);
    }
}
