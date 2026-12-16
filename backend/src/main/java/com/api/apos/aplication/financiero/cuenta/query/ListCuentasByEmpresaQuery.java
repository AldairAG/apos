package com.api.apos.aplication.financiero.cuenta.query;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.api.apos.aplication.financiero.cuenta.CuentaMapper;
import com.api.apos.aplication.financiero.cuenta.dto.CuentaDTO;
import com.api.apos.domain.financiero.cuenta.CuentaRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class ListCuentasByEmpresaQuery {

    private final CuentaRepository cuentaRepository;

    @Transactional(readOnly = true)
    public List<CuentaDTO> execute(Long empresaId) {
        return cuentaRepository.findByEmpresaId(empresaId).stream()
                .map(CuentaMapper::toDto)
                .toList();
    }
}
