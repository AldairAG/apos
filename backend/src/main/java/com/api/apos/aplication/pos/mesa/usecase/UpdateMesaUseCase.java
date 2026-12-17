package com.api.apos.aplication.pos.mesa.usecase;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.api.apos.aplication.pos.mesa.MesaMapper;
import com.api.apos.aplication.pos.mesa.dto.MesaDTO;
import com.api.apos.domain.pos.mesa.Mesa;
import com.api.apos.domain.pos.mesa.MesaRepository;
import com.api.apos.domain.pos.mesa.errors.MesaErrors;
import com.api.apos.middleware.AppException;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class UpdateMesaUseCase {

    private final MesaRepository mesaRepository;

    @Transactional
    public MesaDTO execute(Long id, MesaDTO dto) {
        Mesa mesa = mesaRepository.findById(id)
                .orElseThrow(() -> new AppException(MesaErrors.MESA_NOT_FOUND));

        Long sucursalId = mesa.getSucursal().getId();
        if (mesaRepository.existsBySucursalIdAndNumeroAndIdNot(sucursalId, dto.getNumero(), id)) {
            throw new AppException(MesaErrors.MESA_NUMERO_DUPLICADO);
        }

        mesa.setNumero(dto.getNumero());
        mesa.setNombre(dto.getNombre().trim());
        if (dto.getEstado() != null) {
            mesa.setEstado(dto.getEstado());
        }

        return MesaMapper.toDto(mesaRepository.save(mesa));
    }
}
