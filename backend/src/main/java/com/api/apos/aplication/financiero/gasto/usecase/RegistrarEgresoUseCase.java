package com.api.apos.aplication.financiero.gasto.usecase;

import java.math.BigDecimal;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.api.apos.aplication.financiero.gasto.EgresoMapper;
import com.api.apos.aplication.financiero.gasto.dto.EgresoDTO;
import com.api.apos.aplication.financiero.gasto.dto.RegistrarEgresoRequest;
import com.api.apos.domain.financiero.caja.Caja;
import com.api.apos.domain.financiero.caja.CajaRepository;
import com.api.apos.domain.financiero.caja.errors.CajaErrors;
import com.api.apos.domain.financiero.cuenta.Cuenta;
import com.api.apos.domain.financiero.cuenta.CuentaRepository;
import com.api.apos.domain.financiero.cuenta.errors.CuentaErrors;
import com.api.apos.domain.financiero.gasto.Egreso;
import com.api.apos.domain.financiero.gasto.EgresoRepository;
import com.api.apos.domain.financiero.gasto.errors.EgresoErrors;
import com.api.apos.domain.financiero.movimiento.Movimiento;
import com.api.apos.domain.sistema.categoria.Categoria;
import com.api.apos.domain.sistema.categoria.CategoriaRepository;
import com.api.apos.middleware.AppException;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class RegistrarEgresoUseCase {

    private final EgresoRepository egresoRepository;
    private final CajaRepository cajaRepository;
    private final CuentaRepository cuentaRepository;
    private final CategoriaRepository categoriaRepository;

    @Transactional
    public EgresoDTO execute(RegistrarEgresoRequest request) {
        if (request.getCajaId() == null && request.getCuentaId() == null) {
            throw new AppException(EgresoErrors.ORIGEN_REQUERIDO);
        }
        if (request.getMonto() == null || request.getMonto().compareTo(BigDecimal.ZERO) <= 0) {
            throw new AppException(EgresoErrors.MONTO_INVALIDO);
        }

        Categoria categoria = null;
        if (request.getCategoriaId() != null) {
            categoria = categoriaRepository.findById(request.getCategoriaId())
                    .orElseThrow(() -> new AppException(EgresoErrors.CATEGORIA_NOT_FOUND));
        }

        Movimiento movimiento = Movimiento.builder()
                .monto(request.getMonto())
                .build();

        Egreso egreso = Egreso.builder()
                .tipoEgreso(request.getTipoEgreso())
                .materialId(request.getMaterialId())
                .categoria(categoria)
                .movimiento(movimiento)
                .build();

        if (request.getCajaId() != null) {
            Caja caja = cajaRepository.findById(request.getCajaId())
                    .orElseThrow(() -> new AppException(CajaErrors.CAJA_NOT_FOUND));
            caja.addMovimiento(egreso);
            cajaRepository.save(caja);
        }

        if (request.getCuentaId() != null) {
            Cuenta cuenta = cuentaRepository.findById(request.getCuentaId())
                    .orElseThrow(() -> new AppException(CuentaErrors.CUENTA_NOT_FOUND));
            cuenta.debitar(request.getMonto());
            egreso.setCuenta(cuenta);
            cuentaRepository.save(cuenta);
        }

        Egreso saved = egresoRepository.save(egreso);
        return EgresoMapper.toDto(saved);
    }
}
