package com.api.apos.aplication.pos.mesa;

import com.api.apos.aplication.pos.mesa.dto.MesaDTO;
import com.api.apos.domain.pos.mesa.Mesa;

public final class MesaMapper {

    private MesaMapper() {
    }

    public static MesaDTO toDto(Mesa mesa) {
        if (mesa == null) {
            return null;
        }
        return MesaDTO.builder()
                .id(mesa.getId())
                .sucursalId(mesa.getSucursal() != null ? mesa.getSucursal().getId() : null)
                .numero(mesa.getNumero())
                .nombre(mesa.getNombre())
                .estado(mesa.getEstado())
                .build();
    }
}
