package com.api.apos.aplication.financiero.gasto;

import org.springframework.stereotype.Component;

import com.api.apos.aplication.financiero.gasto.dto.EgresoDTO;
import com.api.apos.domain.financiero.gasto.Egreso;

@Component
public class EgresoMapper {

    public static EgresoDTO toDto(Egreso egreso) {
        if (egreso == null) {
            return null;
        }
        return EgresoDTO.builder()
                .id(egreso.getId())
                .tipoEgreso(egreso.getTipoEgreso())
                .materialId(egreso.getMaterialId())
                .categoriaId(egreso.getCategoria() != null ? egreso.getCategoria().getId() : null)
                .monto(egreso.getMovimiento() != null ? egreso.getMovimiento().getMonto() : null)
                .corteCajaId(egreso.getCorteCaja() != null ? egreso.getCorteCaja().getId() : null)
                .cuentaId(egreso.getCuenta() != null ? egreso.getCuenta().getId() : null)
                .createdAt(egreso.getMovimiento() != null ? egreso.getMovimiento().getCreatedAt() : null)
                .build();
    }
}
