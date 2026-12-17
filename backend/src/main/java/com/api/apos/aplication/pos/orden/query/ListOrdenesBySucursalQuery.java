package com.api.apos.aplication.pos.orden.query;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.api.apos.aplication.pos.orden.OrdenMapper;
import com.api.apos.aplication.pos.orden.dto.OrdenDTO;
import com.api.apos.domain.pos.orden.Orden;
import com.api.apos.domain.pos.orden.OrdenRepository;
import com.api.apos.domain.pos.orden.enums.EstadoOrden;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class ListOrdenesBySucursalQuery {

    private final OrdenRepository ordenRepository;

    @Transactional(readOnly = true)
    public List<OrdenDTO> execute(Long sucursalId, EstadoOrden estado) {
        List<Orden> ordenes = estado != null
                ? ordenRepository.findBySucursalIdAndEstadoOrderByCreatedAtDesc(sucursalId, estado)
                : ordenRepository.findBySucursalIdOrderByCreatedAtDesc(sucursalId);
        return ordenes.stream()
                .map(OrdenMapper::toDto)
                .toList();
    }
}
