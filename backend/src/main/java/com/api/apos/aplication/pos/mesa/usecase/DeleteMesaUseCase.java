package com.api.apos.aplication.pos.mesa.usecase;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.api.apos.domain.pos.mesa.Mesa;
import com.api.apos.domain.pos.mesa.MesaRepository;
import com.api.apos.domain.pos.mesa.errors.MesaErrors;
import com.api.apos.domain.pos.orden.OrdenRepository;
import com.api.apos.domain.pos.orden.enums.EstadoOrden;
import com.api.apos.middleware.AppException;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class DeleteMesaUseCase {

    private final MesaRepository mesaRepository;
    private final OrdenRepository ordenRepository;

    @Transactional
    public void execute(Long id) {
        Mesa mesa = mesaRepository.findById(id)
                .orElseThrow(() -> new AppException(MesaErrors.MESA_NOT_FOUND));

        boolean tieneOrdenesActivas = ordenRepository.existsByMesaIdAndEstadoNotIn(
                id,
                List.of(EstadoOrden.COBRADA, EstadoOrden.CANCELADA)
        );
        if (tieneOrdenesActivas) {
            throw new AppException(MesaErrors.MESA_CON_ORDENES_ACTIVAS);
        }

        mesaRepository.delete(mesa);
    }
}
