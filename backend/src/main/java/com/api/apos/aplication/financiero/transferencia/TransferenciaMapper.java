package com.api.apos.aplication.financiero.transferencia;

import org.springframework.stereotype.Component;

import com.api.apos.aplication.financiero.transferencia.dto.TransferenciaDTO;
import com.api.apos.domain.financiero.transferencia.Transferencia;

@Component
public class TransferenciaMapper {

    public static TransferenciaDTO toDto(Transferencia transferencia) {
        if (transferencia == null) {
            return null;
        }
        return TransferenciaDTO.builder()
                .id(transferencia.getId())
                .monto(transferencia.getMovimiento() != null ? transferencia.getMovimiento().getMonto() : null)
                .cuentaOrigenId(transferencia.getCuentaOrigen() != null ? transferencia.getCuentaOrigen().getId() : null)
                .cuentaDestinoId(transferencia.getCuentaDestino() != null ? transferencia.getCuentaDestino().getId() : null)
                .corteCajaOrigenId(transferencia.getCorteCajaOrigen() != null ? transferencia.getCorteCajaOrigen().getId() : null)
                .createdAt(transferencia.getMovimiento() != null ? transferencia.getMovimiento().getCreatedAt() : null)
                .build();
    }
}
