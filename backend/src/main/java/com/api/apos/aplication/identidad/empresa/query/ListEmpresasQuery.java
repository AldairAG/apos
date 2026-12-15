package com.api.apos.aplication.identidad.empresa.query;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.api.apos.aplication.identidad.empresa.EmpresaMapper;
import com.api.apos.aplication.identidad.empresa.dto.EmpresaDTO;
import com.api.apos.domain.identidad.empresa.EmpresaRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class ListEmpresasQuery {

    private final EmpresaRepository empresaRepository;

    @Transactional(readOnly = true)
    public List<EmpresaDTO> execute() {
        return empresaRepository.findAll().stream()
                .map(EmpresaMapper::toDto)
                .toList();
    }
}
