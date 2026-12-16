package com.api.apos.aplication.financiero.ingreso.usecase;

import java.math.BigDecimal;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.api.apos.aplication.financiero.ingreso.IngresoMapper;
import com.api.apos.aplication.financiero.ingreso.dto.IngresoDTO;
import com.api.apos.aplication.financiero.ingreso.dto.RegistrarIngresoRequest;
import com.api.apos.domain.financiero.caja.Caja;
import com.api.apos.domain.financiero.caja.CajaRepository;
import com.api.apos.domain.financiero.caja.errors.CajaErrors;
import com.api.apos.domain.financiero.cuenta.Cuenta;
import com.api.apos.domain.financiero.cuenta.CuentaRepository;
import com.api.apos.domain.financiero.cuenta.errors.CuentaErrors;
import com.api.apos.domain.financiero.ingreso.Ingreso;
import com.api.apos.domain.financiero.ingreso.IngresoRepository;
import com.api.apos.domain.financiero.ingreso.errors.IngresoErrors;
import com.api.apos.domain.financiero.movimiento.Movimiento;
import com.api.apos.middleware.AppException;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class RegistrarIngresoUseCase {

    private final IngresoRepository ingresoRepository;
    private final CajaRepository cajaRepository;
    private final CuentaRepository cuentaRepository;

    @Transactional
    public IngresoDTO execute(RegistrarIngresoRequest request) {
        if (request.getCajaId() == null && request.getCuentaId() == null) {
            throw new AppException(IngresoErrors.DESTINO_REQUERIDO);
        }
        if (request.getMonto() == null || request.getMonto().compareTo(BigDecimal.ZERO) <= 0) {
            throw new AppException(IngresoErrors.MONTO_INVALIDO);
        }

        Movimiento movimiento = Movimiento.builder()
                .monto(request.getMonto())
                .build();

        Ingreso ingreso = Ingreso.builder()
                .tipoIngreso(request.getTipoIngreso())
                .ventaId(request.getVentaId())
                .movimiento(movimiento)
                .build();

        if (request.getCajaId() != null) {
            Caja caja = cajaRepository.findById(request.getCajaId())
                    .orElseThrow(() -> new AppException(CajaErrors.CAJA_NOT_FOUND));
            caja.addMovimiento(ingreso);
            cajaRepository.save(caja);
        }

        if (request.getCuentaId() != null) {
            Cuenta cuenta = cuentaRepository.findById(request.getCuentaId())
                    .orElseThrow(() -> new AppException(CuentaErrors.CUENTA_NOT_FOUND));
            cuenta.acreditar(request.getMonto());
            ingreso.setCuenta(cuenta);
            cuentaRepository.save(cuenta);
        }

        Ingreso saved = ingresoRepository.save(ingreso);
        return IngresoMapper.toDto(saved);
    }
}
