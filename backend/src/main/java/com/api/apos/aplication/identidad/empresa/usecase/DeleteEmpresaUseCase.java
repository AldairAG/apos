package com.api.apos.aplication.identidad.empresa.usecase;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.api.apos.domain.identidad.empresa.Empresa;
import com.api.apos.domain.identidad.empresa.EmpresaRepository;
import com.api.apos.domain.identidad.empresa.errors.EmpresaErrors;
import com.api.apos.middleware.AppException;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class DeleteEmpresaUseCase {

    private final EmpresaRepository empresaRepository;

    @Transactional
    public void execute(Long id) {
        Empresa empresa = empresaRepository.findById(id)
                .orElseThrow(() -> new AppException(EmpresaErrors.EMPRESA_NOT_FOUND));
        empresaRepository.delete(empresa);
    }
}
