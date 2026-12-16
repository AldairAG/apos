package com.api.apos.aplication.financiero.transferencia.usecase;

import java.math.BigDecimal;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.api.apos.aplication.financiero.transferencia.TransferenciaMapper;
import com.api.apos.aplication.financiero.transferencia.dto.RegistrarTransferenciaRequest;
import com.api.apos.aplication.financiero.transferencia.dto.TransferenciaDTO;
import com.api.apos.domain.financiero.caja.Caja;
import com.api.apos.domain.financiero.caja.CajaRepository;
import com.api.apos.domain.financiero.caja.errors.CajaErrors;
import com.api.apos.domain.financiero.corte_caja.CorteCaja;
import com.api.apos.domain.financiero.cuenta.Cuenta;
import com.api.apos.domain.financiero.cuenta.CuentaRepository;
import com.api.apos.domain.financiero.cuenta.errors.CuentaErrors;
import com.api.apos.domain.financiero.gasto.Egreso;
import com.api.apos.domain.financiero.movimiento.Movimiento;
import com.api.apos.domain.financiero.movimiento.enums.TipoEgreso;
import com.api.apos.domain.financiero.transferencia.Transferencia;
import com.api.apos.domain.financiero.transferencia.TransferenciaRepository;
import com.api.apos.domain.financiero.transferencia.errors.TransferenciaErrors;
import com.api.apos.middleware.AppException;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class RegistrarTransferenciaUseCase {

    private final TransferenciaRepository transferenciaRepository;
    private final CuentaRepository cuentaRepository;
    private final CajaRepository cajaRepository;

    @Transactional
    public TransferenciaDTO execute(RegistrarTransferenciaRequest request) {
        if (request.getCuentaOrigenId() == null && request.getCajaOrigenId() == null) {
            throw new AppException(TransferenciaErrors.ORIGEN_REQUERIDO);
        }
        if (request.getCuentaDestinoId() == null) {
            throw new AppException(TransferenciaErrors.DESTINO_REQUERIDO);
        }
        if (request.getMonto() == null || request.getMonto().compareTo(BigDecimal.ZERO) <= 0) {
            throw new AppException(TransferenciaErrors.MONTO_INVALIDO);
        }
        if (request.getCuentaOrigenId() != null && request.getCuentaOrigenId().equals(request.getCuentaDestinoId())) {
            throw new AppException(CuentaErrors.CUENTA_ORIGEN_DESTINO_IGUALES);
        }

        Cuenta cuentaDestino = cuentaRepository.findById(request.getCuentaDestinoId())
                .orElseThrow(() -> new AppException(CuentaErrors.CUENTA_NOT_FOUND));

        Cuenta cuentaOrigen = null;
        if (request.getCuentaOrigenId() != null) {
            cuentaOrigen = cuentaRepository.findById(request.getCuentaOrigenId())
                    .orElseThrow(() -> new AppException(CuentaErrors.CUENTA_NOT_FOUND));
            cuentaOrigen.debitar(request.getMonto());
            cuentaRepository.save(cuentaOrigen);
        }

        CorteCaja corteCajaOrigen = null;
        if (request.getCajaOrigenId() != null) {
            Caja caja = cajaRepository.findById(request.getCajaOrigenId())
                    .orElseThrow(() -> new AppException(CajaErrors.CAJA_NOT_FOUND));

            Movimiento movEgreso = Movimiento.builder()
                    .monto(request.getMonto())
                    .build();
            Egreso egresoTransferencia = Egreso.builder()
                    .tipoEgreso(TipoEgreso.TRANSFERENCIA)
                    .movimiento(movEgreso)
                    .build();

            caja.addMovimiento(egresoTransferencia);
            corteCajaOrigen = caja.getCorteActual().orElse(null);
            cajaRepository.save(caja);
        }

        cuentaDestino.acreditar(request.getMonto());
        cuentaRepository.save(cuentaDestino);

        Movimiento movimientoTransferencia = Movimiento.builder()
                .monto(request.getMonto())
                .build();

        Transferencia transferencia = Transferencia.builder()
                .movimiento(movimientoTransferencia)
                .cuentaOrigen(cuentaOrigen)
                .cuentaDestino(cuentaDestino)
                .corteCajaOrigen(corteCajaOrigen)
                .build();

        Transferencia saved = transferenciaRepository.save(transferencia);
        return TransferenciaMapper.toDto(saved);
    }
}
