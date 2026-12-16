package com.api.apos.aplication.catalogo.receta.usecase;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.api.apos.aplication.catalogo.receta.RecetaMapper;
import com.api.apos.aplication.catalogo.receta.dto.RecetaDTO;
import com.api.apos.domain.catalogo.receta.Receta;
import com.api.apos.domain.catalogo.receta.RecetaRepository;
import com.api.apos.domain.identidad.empresa.Empresa;
import com.api.apos.domain.identidad.empresa.EmpresaRepository;
import com.api.apos.domain.identidad.empresa.errors.EmpresaErrors;
import com.api.apos.domain.inventario.materiales.Material;
import com.api.apos.domain.inventario.materiales.MaterialRepository;
import com.api.apos.domain.inventario.materiales.errors.MaterialErrors;
import com.api.apos.middleware.AppException;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class CreateRecetaUseCase {

    private final RecetaRepository recetaRepository;
    private final EmpresaRepository empresaRepository;
    private final MaterialRepository materialRepository;
    private final RecetaMapper recetaMapper;

    @Transactional
    public RecetaDTO execute(RecetaDTO dto) {
        Empresa empresa = empresaRepository.findById(dto.getEmpresaId())
                .orElseThrow(() -> new AppException(EmpresaErrors.EMPRESA_NOT_FOUND));

        Material materialProducido = dto.getMaterialProducidoId() != null
                ? materialRepository.findById(dto.getMaterialProducidoId())
                        .orElseThrow(() -> new AppException(MaterialErrors.MATERIAL_NOT_FOUND))
                : null;

        Receta receta = recetaMapper.toEntity(dto, empresa, materialProducido);
        Receta saved = recetaRepository.save(receta);
        return RecetaMapper.toDto(saved);
    }
}
