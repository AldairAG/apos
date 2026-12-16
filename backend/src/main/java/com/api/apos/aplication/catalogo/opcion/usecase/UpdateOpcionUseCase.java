package com.api.apos.aplication.catalogo.opcion.usecase;

import java.math.BigDecimal;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.api.apos.aplication.catalogo.opcion.OpcionMapper;
import com.api.apos.aplication.catalogo.opcion.dto.OpcionDTO;
import com.api.apos.domain.catalogo.modificador.opcion.Opcion;
import com.api.apos.domain.catalogo.modificador.opcion.OpcionRepository;
import com.api.apos.domain.catalogo.modificador.opcion.errors.OpcionErrors;
import com.api.apos.domain.inventario.materiales.Material;
import com.api.apos.domain.inventario.materiales.MaterialRepository;
import com.api.apos.domain.inventario.materiales.errors.MaterialErrors;
import com.api.apos.middleware.AppException;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class UpdateOpcionUseCase {

    private final OpcionRepository opcionRepository;
    private final MaterialRepository materialRepository;
    private final OpcionMapper opcionMapper;

    @Transactional
    public OpcionDTO execute(Long id, OpcionDTO dto) {
        if (dto.getPrecio().compareTo(BigDecimal.ZERO) < 0) {
            throw new AppException(OpcionErrors.PRECIO_INVALIDO);
        }

        Opcion opcion = opcionRepository.findById(id)
                .orElseThrow(() -> new AppException(OpcionErrors.OPCION_NOT_FOUND));

        Material material = dto.getMaterialId() != null
                ? materialRepository.findById(dto.getMaterialId())
                        .orElseThrow(() -> new AppException(MaterialErrors.MATERIAL_NOT_FOUND))
                : null;

        opcionMapper.updateEntity(opcion, dto, material);
        Opcion saved = opcionRepository.save(opcion);
        return OpcionMapper.toDto(saved);
    }
}
