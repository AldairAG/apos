package com.api.apos.aplication.pos.orden.usecase;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.api.apos.aplication.pos.orden.OrdenMapper;
import com.api.apos.aplication.pos.orden.dto.OrdenDTO;
import com.api.apos.domain.pos.orden.Orden;
import com.api.apos.domain.pos.orden.OrdenRepository;
import com.api.apos.domain.pos.orden.enums.EstadoOrden;
import com.api.apos.domain.pos.orden.errors.OrdenErrors;
import com.api.apos.middleware.AppException;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class AvanzarEstadoOrdenUseCase {

    private final OrdenRepository ordenRepository;

    @Transactional
    public OrdenDTO execute(Long id) {
        Orden orden = ordenRepository.findById(id)
                .orElseThrow(() -> new AppException(OrdenErrors.ORDEN_NOT_FOUND));

        if (orden.getEstado() == EstadoOrden.COBRADA) {
            throw new AppException(OrdenErrors.ORDEN_YA_COBRADA);
        }
        if (orden.getEstado() == EstadoOrden.CANCELADA) {
            throw new AppException(OrdenErrors.ORDEN_YA_CANCELADA);
        }

        EstadoOrden siguiente = orden.getEstado().siguiente();
        if (siguiente == EstadoOrden.COBRADA) {
            throw new AppException(OrdenErrors.ORDEN_NO_EDITABLE);
        }

        orden.setEstado(siguiente);
        return OrdenMapper.toDto(ordenRepository.save(orden));
    }
}
