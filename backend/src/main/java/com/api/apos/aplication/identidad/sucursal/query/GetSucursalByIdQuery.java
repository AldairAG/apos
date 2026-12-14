package com.api.apos.aplication.identidad.sucursal.query;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.api.apos.aplication.identidad.sucursal.SucursalMapper;
import com.api.apos.aplication.identidad.sucursal.dto.SucursalDTO;
import com.api.apos.domain.identidad.sucursal.Sucursal;
import com.api.apos.domain.identidad.sucursal.SucursalRepository;
import com.api.apos.domain.identidad.sucursal.errors.SucursalErrors;
import com.api.apos.middleware.AppException;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class GetSucursalByIdQuery {

    private final SucursalRepository sucursalRepository;
    private final SucursalMapper sucursalMapper;

    @Transactional(readOnly = true)
    public SucursalDTO execute(Long id) {
        Sucursal sucursal = sucursalRepository.findById(id)
                .orElseThrow(() -> new AppException(SucursalErrors.SUCURSAL_NOT_FOUND));
        return sucursalMapper.toDto(sucursal);
    }
}
