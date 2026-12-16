package com.api.apos.aplication.financiero.cuenta;

import java.math.BigDecimal;

import org.springframework.stereotype.Component;

import com.api.apos.aplication.financiero.cuenta.dto.CuentaDTO;
import com.api.apos.domain.financiero.cuenta.Cuenta;
import com.api.apos.domain.identidad.empresa.Empresa;

@Component
public class CuentaMapper {

    public static CuentaDTO toDto(Cuenta cuenta) {
        if (cuenta == null) {
            return null;
        }
        return CuentaDTO.builder()
                .id(cuenta.getId())
                .nombre(cuenta.getNombre())
                .tipo(cuenta.getTipo())
                .saldo(cuenta.getSaldo())
                .cuentaDestino(cuenta.getCuentaDestino())
                .empresaId(cuenta.getEmpresa() != null ? cuenta.getEmpresa().getId() : null)
                .build();
    }

    public Cuenta toEntity(CuentaDTO dto, Empresa empresa) {
        return Cuenta.builder()
                .nombre(dto.getNombre().trim())
                .tipo(dto.getTipo())
                .saldo(dto.getSaldo() != null ? dto.getSaldo() : BigDecimal.ZERO)
                .cuentaDestino(dto.getCuentaDestino() != null ? dto.getCuentaDestino() : Boolean.FALSE)
                .empresa(empresa)
                .build();
    }

    public void updateEntity(Cuenta cuenta, CuentaDTO dto) {
        cuenta.setNombre(dto.getNombre().trim());
        cuenta.setTipo(dto.getTipo());
        if (dto.getCuentaDestino() != null) {
            cuenta.setCuentaDestino(dto.getCuentaDestino());
        }
    }
}
