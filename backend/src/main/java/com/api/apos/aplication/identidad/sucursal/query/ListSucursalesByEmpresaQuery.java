package com.api.apos.aplication.identidad.sucursal.query;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.api.apos.aplication.identidad.sucursal.SucursalMapper;
import com.api.apos.aplication.identidad.sucursal.dto.SucursalDTO;
import com.api.apos.domain.identidad.sucursal.SucursalRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class ListSucursalesByEmpresaQuery {

    private final SucursalRepository sucursalRepository;
    private final SucursalMapper sucursalMapper;

    @Transactional(readOnly = true)
    public List<SucursalDTO> execute(Long empresaId) {
        return sucursalRepository.findByEmpresaId(empresaId).stream()
                .map(sucursalMapper::toDto)
                .toList();
    }
}
