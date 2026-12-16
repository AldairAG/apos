package com.api.apos.aplication.catalogo.opcion.query;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.api.apos.aplication.catalogo.opcion.OpcionMapper;
import com.api.apos.aplication.catalogo.opcion.dto.OpcionDTO;
import com.api.apos.domain.catalogo.modificador.opcion.OpcionRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class ListOpcionesByModificadorQuery {

    private final OpcionRepository opcionRepository;

    @Transactional(readOnly = true)
    public List<OpcionDTO> execute(Long modificadorId) {
        return opcionRepository.findByModificadorId(modificadorId).stream()
                .map(OpcionMapper::toDto)
                .toList();
    }
}
