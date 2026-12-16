package com.api.apos.aplication.catalogo.modificador.usecase;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.api.apos.aplication.catalogo.modificador.ModificadorMapper;
import com.api.apos.aplication.catalogo.modificador.dto.ModificadorDTO;
import com.api.apos.domain.catalogo.modificador.Modificador;
import com.api.apos.domain.catalogo.modificador.ModificadorRepository;
import com.api.apos.domain.identidad.empresa.Empresa;
import com.api.apos.domain.identidad.empresa.EmpresaRepository;
import com.api.apos.domain.identidad.empresa.errors.EmpresaErrors;
import com.api.apos.middleware.AppException;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class CreateModificadorUseCase {

    private final ModificadorRepository modificadorRepository;
    private final EmpresaRepository empresaRepository;
    private final ModificadorMapper modificadorMapper;

    @Transactional
    public ModificadorDTO execute(ModificadorDTO dto) {
        Empresa empresa = empresaRepository.findById(dto.getEmpresaId())
                .orElseThrow(() -> new AppException(EmpresaErrors.EMPRESA_NOT_FOUND));

        Modificador modificador = modificadorMapper.toEntity(dto, empresa);
        Modificador saved = modificadorRepository.save(modificador);
        return ModificadorMapper.toDto(saved);
    }
}
