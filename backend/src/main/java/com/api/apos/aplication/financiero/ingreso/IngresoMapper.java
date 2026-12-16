package com.api.apos.aplication.financiero.ingreso;

import org.springframework.stereotype.Component;

import com.api.apos.aplication.financiero.ingreso.dto.IngresoDTO;
import com.api.apos.domain.financiero.ingreso.Ingreso;

@Component
public class IngresoMapper {

    public static IngresoDTO toDto(Ingreso ingreso) {
        if (ingreso == null) {
            return null;
        }
        return IngresoDTO.builder()
                .id(ingreso.getId())
                .tipoIngreso(ingreso.getTipoIngreso())
                .ventaId(ingreso.getVentaId())
                .monto(ingreso.getMovimiento() != null ? ingreso.getMovimiento().getMonto() : null)
                .corteCajaId(ingreso.getCorteCaja() != null ? ingreso.getCorteCaja().getId() : null)
                .cuentaId(ingreso.getCuenta() != null ? ingreso.getCuenta().getId() : null)
                .createdAt(ingreso.getMovimiento() != null ? ingreso.getMovimiento().getCreatedAt() : null)
                .build();
    }
}
