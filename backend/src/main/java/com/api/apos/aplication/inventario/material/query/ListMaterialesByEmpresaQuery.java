package com.api.apos.aplication.inventario.material.query;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.api.apos.aplication.inventario.material.MaterialMapper;
import com.api.apos.aplication.inventario.material.dto.MaterialDTO;
import com.api.apos.domain.inventario.materiales.MaterialRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class ListMaterialesByEmpresaQuery {

    private final MaterialRepository materialRepository;

    @Transactional(readOnly = true)
    public List<MaterialDTO> execute(Long empresaId) {
        return materialRepository.findByEmpresaId(empresaId).stream()
                .map(MaterialMapper::toDto)
                .toList();
    }
}
