package com.api.apos.aplication.inventario.existencia.query;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.api.apos.aplication.inventario.existencia.ExistenciaMapper;
import com.api.apos.aplication.inventario.existencia.dto.ExistenciaDTO;
import com.api.apos.domain.inventario.existencia.ExistenciaRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class ListExistenciasBySucursalQuery {

    private final ExistenciaRepository existenciaRepository;

    @Transactional(readOnly = true)
    public List<ExistenciaDTO> execute(Long sucursalId) {
        return existenciaRepository.findBySucursalId(sucursalId).stream()
                .map(ExistenciaMapper::toDto)
                .toList();
    }
}
