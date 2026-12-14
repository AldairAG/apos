package com.api.apos.aplication.identidad.sucursal.usecase;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.api.apos.aplication.identidad.sucursal.SucursalMapper;
import com.api.apos.aplication.identidad.sucursal.dto.SucursalDTO;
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
    private final SucursalMapper sucursalMapper;

    @Transactional
    public SucursalDTO execute(SucursalDTO dto) {
        Empresa empresa = empresaRepository.findById(dto.getEmpresaId())
                .orElseThrow(() -> new AppException(EmpresaErrors.EMPRESA_NOT_FOUND));

        Sucursal sucursal = sucursalMapper.toEntity(dto, empresa);
        Sucursal saved = sucursalRepository.save(sucursal);
        return sucursalMapper.toDto(saved);
    }
}
