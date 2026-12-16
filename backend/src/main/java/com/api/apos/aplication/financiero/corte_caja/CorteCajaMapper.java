package com.api.apos.aplication.financiero.corte_caja;

import org.springframework.stereotype.Component;

import com.api.apos.aplication.financiero.corte_caja.dto.CorteCajaDTO;
import com.api.apos.domain.financiero.corte_caja.CorteCaja;

@Component
public class CorteCajaMapper {

    public static CorteCajaDTO toDto(CorteCaja corte) {
        if (corte == null) {
            return null;
        }
        return CorteCajaDTO.builder()
                .id(corte.getId())
                .cajaId(corte.getCaja() != null ? corte.getCaja().getId() : null)
                .saldoInicial(corte.getSaldoInicial())
                .saldoTotal(corte.getSaldoTotal())
                .efectivoContado(corte.getEfectivoContado())
                .diferencia(corte.getDiferencia())
                .gastosTotales(corte.getGastosTotales())
                .ventasTotales(corte.getVentasTotales())
                .egresosTotales(corte.getEgresosTotales())
                .ingresosTotales(corte.getIngresosTotales())
                .fechaApertura(corte.getFechaApertura())
                .fechaCierre(corte.getFechaCierre())
                .build();
    }
}
