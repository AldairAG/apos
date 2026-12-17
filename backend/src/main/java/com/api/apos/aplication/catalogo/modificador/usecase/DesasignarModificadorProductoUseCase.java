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
public class DesasignarModificadorProductoUseCase {

    private final ModificadorRepository modificadorRepository;

    @Transactional
    public ModificadorDTO execute(Long modificadorId, Long productoId) {
        Modificador modificador = modificadorRepository.findById(modificadorId)
                .orElseThrow(() -> new AppException(ModificadorErrors.MODIFICADOR_NOT_FOUND));

        modificador.getProductos().removeIf(p -> p.getId().equals(productoId));
        Modificador saved = modificadorRepository.save(modificador);
        return ModificadorMapper.toDto(saved);
    }
}
