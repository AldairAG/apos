package com.api.apos.aplication.financiero.caja.usecase;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.api.apos.aplication.financiero.caja.CajaMapper;
import com.api.apos.aplication.financiero.caja.dto.CajaDTO;
import com.api.apos.domain.financiero.caja.Caja;
import com.api.apos.domain.financiero.caja.CajaRepository;
import com.api.apos.domain.identidad.sucursal.Sucursal;
import com.api.apos.domain.identidad.sucursal.SucursalRepository;
import com.api.apos.domain.identidad.sucursal.errors.SucursalErrors;
import com.api.apos.middleware.AppException;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class CreateCajaUseCase {

    private final CajaRepository cajaRepository;
    private final SucursalRepository sucursalRepository;
    private final CajaMapper cajaMapper;

    @Transactional
    public CajaDTO execute(CajaDTO dto) {
        Sucursal sucursal = sucursalRepository.findById(dto.getSucursalId())
                .orElseThrow(() -> new AppException(SucursalErrors.SUCURSAL_NOT_FOUND));

        Caja caja = cajaMapper.toEntity(dto, sucursal);
        Caja saved = cajaRepository.save(caja);
        return CajaMapper.toDto(saved);
    }
}
