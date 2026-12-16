package com.api.apos.aplication.catalogo.modificador.query;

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
public class GetModificadorByIdQuery {

    private final ModificadorRepository modificadorRepository;

    @Transactional(readOnly = true)
    public ModificadorDTO execute(Long id) {
        Modificador modificador = modificadorRepository.findById(id)
                .orElseThrow(() -> new AppException(ModificadorErrors.MODIFICADOR_NOT_FOUND));
        return ModificadorMapper.toDto(modificador);
    }
}
