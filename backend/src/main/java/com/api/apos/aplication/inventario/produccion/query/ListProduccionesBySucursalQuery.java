package com.api.apos.aplication.inventario.produccion.query;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.api.apos.aplication.inventario.produccion.dto.RegistroProduccionDTO;
import com.api.apos.domain.inventario.produccion.RegistroProduccion;
import com.api.apos.domain.inventario.produccion.RegistroProduccionRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class ListProduccionesBySucursalQuery {

    private final RegistroProduccionRepository registroProduccionRepository;

    @Transactional(readOnly = true)
    public List<RegistroProduccionDTO> execute(Long sucursalId) {
        return registroProduccionRepository.findBySucursalIdOrderByFechaDesc(sucursalId)
                .stream()
                .map(this::toDto)
                .toList();
    }

    private RegistroProduccionDTO toDto(RegistroProduccion registro) {
        return RegistroProduccionDTO.builder()
                .id(registro.getId())
                .sucursalId(registro.getSucursal() != null ? registro.getSucursal().getId() : null)
                .recetaId(registro.getReceta() != null ? registro.getReceta().getId() : null)
                .recetaNombre(registro.getReceta() != null ? registro.getReceta().getNombre() : null)
                .materialProducidoId(registro.getMaterialProducido() != null ? registro.getMaterialProducido().getId() : null)
                .materialProducidoNombre(registro.getMaterialProducido() != null ? registro.getMaterialProducido().getNombre() : null)
                .unidadMedida(registro.getMaterialProducido() != null ? registro.getMaterialProducido().getUnidadMedida() : null)
                .cantidadLotes(registro.getCantidadLotes())
                .costoEstimado(registro.getCostoEstimado())
                .nota(registro.getNota())
                .fecha(registro.getFecha())
                .build();
    }
}
