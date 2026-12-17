package com.api.apos.aplication.pos.mesa.query;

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
public class GetMesaByIdQuery {

    private final MesaRepository mesaRepository;

    @Transactional(readOnly = true)
    public MesaDTO execute(Long id) {
        Mesa mesa = mesaRepository.findById(id)
                .orElseThrow(() -> new AppException(MesaErrors.MESA_NOT_FOUND));
        return MesaMapper.toDto(mesa);
    }
}
