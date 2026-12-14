package com.api.apos.aplication.identidad.empresa.usecase;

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
public class UpdateEmpresaUseCase {

    private final EmpresaRepository empresaRepository;
    private final EmpresaMapper empresaMapper;

    @Transactional
    public EmpresaDTO execute(Long id, EmpresaDTO dto) {
        Empresa empresa = empresaRepository.findById(id)
                .orElseThrow(() -> new AppException(EmpresaErrors.EMPRESA_NOT_FOUND));

        empresaMapper.updateEntity(empresa, dto);
        Empresa saved = empresaRepository.save(empresa);
        return empresaMapper.toDto(saved);
    }
}
