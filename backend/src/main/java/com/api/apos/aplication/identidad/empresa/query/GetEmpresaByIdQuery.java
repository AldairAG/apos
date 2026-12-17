package com.api.apos.aplication.identidad.empresa.query;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.api.apos.aplication.identidad.empresa.EmpresaMapper;
import com.api.apos.aplication.identidad.empresa.dto.EmpresaDTO;
import com.api.apos.domain.identidad.empresa.Empresa;
import com.api.apos.domain.identidad.empresa.EmpresaRepository;
import com.api.apos.domain.identidad.empresa.errors.EmpresaErrors;
import com.api.apos.middleware.AppException;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class GetEmpresaByIdQuery {

    private final EmpresaRepository empresaRepository;
    private final EmpresaMapper empresaMapper;

    @Transactional(readOnly = true)
    public EmpresaDTO execute(Long id) {
        Empresa empresa = empresaRepository.findById(id)
                .orElseThrow(() -> new AppException(EmpresaErrors.EMPRESA_NOT_FOUND));
        return empresaMapper.toDto(empresa);
    }
}
