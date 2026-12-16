package com.api.apos.aplication.financiero.caja;

import java.math.BigDecimal;

import org.springframework.stereotype.Component;

import com.api.apos.aplication.financiero.caja.dto.CajaDTO;
import com.api.apos.aplication.financiero.corte_caja.CorteCajaMapper;
import com.api.apos.domain.financiero.caja.Caja;
import com.api.apos.domain.financiero.caja.enums.EstadoCaja;
import com.api.apos.domain.identidad.sucursal.Sucursal;

@Component
public class CajaMapper {

    public static CajaDTO toDto(Caja caja) {
        if (caja == null) {
            return null;
        }
        return CajaDTO.builder()
                .id(caja.getId())
                .nombre(caja.getNombre())
                .saldo(caja.getSaldo())
                .saldoAnterior(caja.getSaldoAnterior())
                .closedAt(caja.getClosedAt())
                .updateAt(caja.getUpdateAt())
                .estadoCaja(caja.getEstadoCaja())
                .sucursalId(caja.getSucursal() != null ? caja.getSucursal().getId() : null)
                .corteActual(caja.getCorteActual().map(CorteCajaMapper::toDto).orElse(null))
                .build();
    }

    public Caja toEntity(CajaDTO dto, Sucursal sucursal) {
        return Caja.builder()
                .nombre(dto.getNombre().trim())
                .saldo(BigDecimal.ZERO)
                .saldoAnterior(BigDecimal.ZERO)
                .estadoCaja(EstadoCaja.CERRADA)
                .sucursal(sucursal)
                .build();
    }

    public void updateEntity(Caja caja, CajaDTO dto) {
        caja.setNombre(dto.getNombre().trim());
    }
}
