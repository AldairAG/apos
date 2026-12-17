package com.api.apos.aplication.identidad.sucursal.usecase;

import java.math.BigDecimal;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.api.apos.aplication.identidad.sucursal.SucursalMapper;
import com.api.apos.aplication.identidad.sucursal.dto.SucursalDTO;
import com.api.apos.domain.financiero.caja.Caja;
import com.api.apos.domain.financiero.caja.CajaRepository;
import com.api.apos.domain.financiero.caja.enums.EstadoCaja;
import com.api.apos.domain.identidad.empresa.Empresa;
import com.api.apos.domain.identidad.empresa.EmpresaRepository;
import com.api.apos.domain.identidad.empresa.errors.EmpresaErrors;
import com.api.apos.domain.identidad.sucursal.Sucursal;
import com.api.apos.domain.identidad.sucursal.SucursalRepository;
import com.api.apos.middleware.AppException;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class CreateSucursalUseCase {

    private final SucursalRepository sucursalRepository;
    private final EmpresaRepository empresaRepository;
    private final CajaRepository cajaRepository;

    @Transactional
    public SucursalDTO execute(SucursalDTO dto) {
        Empresa empresa = empresaRepository.findById(dto.getEmpresaId())
                .orElseThrow(() -> new AppException(EmpresaErrors.EMPRESA_NOT_FOUND));

        Sucursal sucursal = SucursalMapper.toEntity(dto, empresa);
        Sucursal saved = sucursalRepository.save(sucursal);

        Caja cajaDefault = Caja.builder()
                .nombre("Caja Principal")
                .saldo(BigDecimal.ZERO)
                .saldoAnterior(BigDecimal.ZERO)
                .estadoCaja(EstadoCaja.CERRADA)
                .sucursal(saved)
                .build();
        cajaRepository.save(cajaDefault);

        return SucursalMapper.toDto(saved);
    }
}
