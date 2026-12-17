package com.api.apos.aplication.pos.mesa.usecase;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.api.apos.aplication.pos.mesa.MesaMapper;
import com.api.apos.aplication.pos.mesa.dto.MesaDTO;
import com.api.apos.domain.identidad.sucursal.Sucursal;
import com.api.apos.domain.identidad.sucursal.SucursalRepository;
import com.api.apos.domain.identidad.sucursal.errors.SucursalErrors;
import com.api.apos.domain.pos.mesa.Mesa;
import com.api.apos.domain.pos.mesa.MesaRepository;
import com.api.apos.domain.pos.mesa.enums.EstadoMesa;
import com.api.apos.domain.pos.mesa.errors.MesaErrors;
import com.api.apos.middleware.AppException;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class CreateMesaUseCase {

    private final MesaRepository mesaRepository;
    private final SucursalRepository sucursalRepository;

    @Transactional
    public MesaDTO execute(MesaDTO dto) {
        Sucursal sucursal = sucursalRepository.findById(dto.getSucursalId())
                .orElseThrow(() -> new AppException(SucursalErrors.SUCURSAL_NOT_FOUND));

        if (mesaRepository.existsBySucursalIdAndNumero(sucursal.getId(), dto.getNumero())) {
            throw new AppException(MesaErrors.MESA_NUMERO_DUPLICADO);
        }

        Mesa mesa = Mesa.builder()
                .sucursal(sucursal)
                .numero(dto.getNumero())
                .nombre(dto.getNombre().trim())
                .estado(dto.getEstado() != null ? dto.getEstado() : EstadoMesa.LIBRE)
                .build();

        return MesaMapper.toDto(mesaRepository.save(mesa));
    }
}
