package com.api.apos.aplication.pos.mesa.query;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.api.apos.aplication.pos.mesa.MesaMapper;
import com.api.apos.aplication.pos.mesa.dto.MesaDTO;
import com.api.apos.domain.pos.mesa.MesaRepository;
import com.api.apos.domain.pos.orden.Orden;
import com.api.apos.domain.pos.orden.OrdenRepository;
import com.api.apos.domain.pos.orden.enums.EstadoOrden;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class ListMesasBySucursalQuery {

    private static final List<EstadoOrden> ESTADOS_ACTIVOS = List.of(
            EstadoOrden.PENDIENTE,
            EstadoOrden.EN_PREPARACION,
            EstadoOrden.LISTA,
            EstadoOrden.ENTREGADA
    );

    private final MesaRepository mesaRepository;
    private final OrdenRepository ordenRepository;

    @Transactional(readOnly = true)
    public List<MesaDTO> execute(Long sucursalId) {
        List<Orden> ordenesActivas = ordenRepository.findBySucursalIdAndEstadoInOrderByCreatedAtDesc(
                sucursalId,
                ESTADOS_ACTIVOS
        );

        Map<Long, Orden> ordenActivaPorMesa = new HashMap<>();
        for (Orden orden : ordenesActivas) {
            if (orden.getMesa() != null) {
                ordenActivaPorMesa.putIfAbsent(orden.getMesa().getId(), orden);
            }
        }

        return mesaRepository.findBySucursalIdOrderByNumeroAsc(sucursalId)
                .stream()
                .map(mesa -> {
                    MesaDTO dto = MesaMapper.toDto(mesa);
                    Orden activa = ordenActivaPorMesa.get(mesa.getId());
                    if (activa != null) {
                        dto.setOrdenActualId(activa.getId());
                        dto.setOrdenActualEstado(activa.getEstado());
                        dto.setOrdenActualTotal(activa.getTotal());
                    }
                    return dto;
                })
                .toList();
    }
}
