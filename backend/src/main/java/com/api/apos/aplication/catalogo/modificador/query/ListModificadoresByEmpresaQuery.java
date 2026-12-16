package com.api.apos.aplication.catalogo.modificador.query;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.api.apos.aplication.catalogo.modificador.ModificadorMapper;
import com.api.apos.aplication.catalogo.modificador.dto.ModificadorDTO;
import com.api.apos.domain.catalogo.modificador.ModificadorRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class ListModificadoresByEmpresaQuery {

    private final ModificadorRepository modificadorRepository;

    @Transactional(readOnly = true)
    public List<ModificadorDTO> execute(Long empresaId) {
        return modificadorRepository.findByEmpresaId(empresaId).stream()
                .map(ModificadorMapper::toDto)
                .toList();
    }
}
