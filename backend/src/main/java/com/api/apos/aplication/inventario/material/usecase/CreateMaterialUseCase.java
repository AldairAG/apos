package com.api.apos.aplication.inventario.material.usecase;

import java.math.BigDecimal;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.api.apos.aplication.inventario.material.MaterialMapper;
import com.api.apos.aplication.inventario.material.dto.MaterialDTO;
import com.api.apos.domain.identidad.empresa.Empresa;
import com.api.apos.domain.identidad.empresa.EmpresaRepository;
import com.api.apos.domain.identidad.empresa.errors.EmpresaErrors;
import com.api.apos.domain.inventario.materiales.Material;
import com.api.apos.domain.inventario.materiales.MaterialRepository;
import com.api.apos.domain.inventario.materiales.errors.MaterialErrors;
import com.api.apos.domain.sistema.categoria.Categoria;
import com.api.apos.domain.sistema.categoria.CategoriaRepository;
import com.api.apos.middleware.AppException;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class CreateMaterialUseCase {

    private final MaterialRepository materialRepository;
    private final EmpresaRepository empresaRepository;
    private final CategoriaRepository categoriaRepository;
    private final MaterialMapper materialMapper;

    @Transactional
    public MaterialDTO execute(MaterialDTO dto) {
        if (dto.getCantidadPorUnidad() != null && dto.getCantidadPorUnidad() <= 0) {
            throw new AppException(MaterialErrors.CANTIDAD_INVALIDA);
        }
        if (dto.getPrecioPorUnidad() != null && dto.getPrecioPorUnidad().compareTo(BigDecimal.ZERO) < 0) {
            throw new AppException(MaterialErrors.PRECIO_INVALIDO);
        }

        Empresa empresa = empresaRepository.findById(dto.getEmpresaId())
                .orElseThrow(() -> new AppException(EmpresaErrors.EMPRESA_NOT_FOUND));

        Categoria categoria = dto.getCategoriaId() != null
                ? categoriaRepository.findById(dto.getCategoriaId()).orElse(null)
                : null;

        Material material = materialMapper.toEntity(dto, empresa, categoria);
        Material saved = materialRepository.save(material);
        return MaterialMapper.toDto(saved);
    }
}
