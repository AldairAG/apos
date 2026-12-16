package com.api.apos.aplication.catalogo.ingrediente.query;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.api.apos.aplication.catalogo.ingrediente.IngredienteMapper;
import com.api.apos.aplication.catalogo.ingrediente.dto.IngredienteDTO;
import com.api.apos.domain.catalogo.ingrediente.IngredienteRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class ListIngredientesByProductoQuery {

    private final IngredienteRepository ingredienteRepository;

    @Transactional(readOnly = true)
    public List<IngredienteDTO> execute(Long productoId) {
        return ingredienteRepository.findByProductoId(productoId).stream()
                .map(IngredienteMapper::toDto)
                .toList();
    }
}
