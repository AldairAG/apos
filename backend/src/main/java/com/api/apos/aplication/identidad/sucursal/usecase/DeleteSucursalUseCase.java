package com.api.apos.aplication.identidad.sucursal.usecase;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.api.apos.domain.identidad.sucursal.Sucursal;
import com.api.apos.domain.identidad.sucursal.SucursalRepository;
import com.api.apos.domain.identidad.sucursal.errors.SucursalErrors;
import com.api.apos.middleware.AppException;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class DeleteSucursalUseCase {

    private final SucursalRepository sucursalRepository;

    @Transactional
    public void execute(Long id) {
        Sucursal sucursal = sucursalRepository.findById(id)
                .orElseThrow(() -> new AppException(SucursalErrors.SUCURSAL_NOT_FOUND));
        sucursalRepository.delete(sucursal);
    }
}
