package com.api.apos.aplication.catalogo.modificador.usecase;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.api.apos.aplication.catalogo.modificador.ModificadorMapper;
import com.api.apos.aplication.catalogo.modificador.dto.ModificadorDTO;
import com.api.apos.domain.catalogo.modificador.Modificador;
import com.api.apos.domain.catalogo.modificador.ModificadorRepository;
import com.api.apos.domain.catalogo.modificador.errors.ModificadorErrors;
import com.api.apos.middleware.AppException;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class UpdateModificadorUseCase {

    private final ModificadorRepository modificadorRepository;
    private final ModificadorMapper modificadorMapper;

    @Transactional
    public ModificadorDTO execute(Long id, ModificadorDTO dto) {
        Modificador modificador = modificadorRepository.findById(id)
                .orElseThrow(() -> new AppException(ModificadorErrors.MODIFICADOR_NOT_FOUND));

        modificadorMapper.updateEntity(modificador, dto);
        Modificador saved = modificadorRepository.save(modificador);
        return ModificadorMapper.toDto(saved);
    }
}
