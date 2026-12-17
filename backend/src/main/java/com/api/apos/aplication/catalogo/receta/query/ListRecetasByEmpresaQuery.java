package com.api.apos.aplication.catalogo.receta.query;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.api.apos.aplication.catalogo.receta.RecetaMapper;
import com.api.apos.aplication.catalogo.receta.dto.RecetaDTO;
import com.api.apos.domain.catalogo.receta.RecetaRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class ListRecetasByEmpresaQuery {

    private final RecetaRepository recetaRepository;

    @Transactional(readOnly = true)
    public List<RecetaDTO> execute(Long empresaId) {
        return recetaRepository.findByEmpresaId(empresaId).stream()
                .map(RecetaMapper::toDto)
                .toList();
    }
}
