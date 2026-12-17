package com.api.apos.aplication.pos.mesa.usecase;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.api.apos.aplication.pos.mesa.MesaMapper;
import com.api.apos.aplication.pos.mesa.dto.CambiarEstadoMesaRequest;
import com.api.apos.aplication.pos.mesa.dto.MesaDTO;
import com.api.apos.domain.pos.mesa.Mesa;
import com.api.apos.domain.pos.mesa.MesaRepository;
import com.api.apos.domain.pos.mesa.errors.MesaErrors;
import com.api.apos.middleware.AppException;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class CambiarEstadoMesaUseCase {

    private final MesaRepository mesaRepository;

    @Transactional
    public MesaDTO execute(Long id, CambiarEstadoMesaRequest request) {
        Mesa mesa = mesaRepository.findById(id)
                .orElseThrow(() -> new AppException(MesaErrors.MESA_NOT_FOUND));

        mesa.setEstado(request.getEstado());
        return MesaMapper.toDto(mesaRepository.save(mesa));
    }
}
