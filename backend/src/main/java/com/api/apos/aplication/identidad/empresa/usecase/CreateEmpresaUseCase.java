package com.api.apos.aplication.identidad.empresa.usecase;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.api.apos.aplication.identidad.empresa.EmpresaMapper;
import com.api.apos.aplication.identidad.empresa.dto.EmpresaDTO;
import com.api.apos.domain.identidad.empresa.Empresa;
import com.api.apos.domain.identidad.empresa.EmpresaRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class CreateEmpresaUseCase {

    private final EmpresaRepository empresaRepository;
    private final EmpresaMapper empresaMapper;

    @Transactional
    public EmpresaDTO execute(EmpresaDTO dto) {
        Empresa empresa = empresaMapper.toEntity(dto);
        Empresa saved = empresaRepository.save(empresa);
        return empresaMapper.toDto(saved);
    }
}
