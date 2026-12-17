package com.api.apos.aplication.pos.orden.usecase;

import java.util.Collections;
import java.util.List;
import java.util.Map;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.api.apos.aplication.pos.orden.OrdenInventarioService;
import com.api.apos.aplication.pos.orden.OrdenMapper;
import com.api.apos.aplication.pos.orden.dto.OrdenDTO;
import com.api.apos.domain.pos.detalle_extra.DetalleExtraRepository;
import com.api.apos.domain.pos.detalle_orden.DetalleOrden;
import com.api.apos.domain.pos.detalle_orden.DetalleOrdenRepository;
import com.api.apos.domain.pos.mesa.Mesa;
import com.api.apos.domain.pos.mesa.MesaRepository;
import com.api.apos.domain.pos.mesa.enums.EstadoMesa;
import com.api.apos.domain.pos.orden.Orden;
import com.api.apos.domain.pos.orden.OrdenRepository;
import com.api.apos.domain.pos.orden.enums.EstadoOrden;
import com.api.apos.domain.pos.orden.errors.OrdenErrors;
import com.api.apos.middleware.AppException;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class CancelarOrdenUseCase {

    private final OrdenRepository ordenRepository;
    private final DetalleOrdenRepository detalleOrdenRepository;
    private final DetalleExtraRepository detalleExtraRepository;
    private final MesaRepository mesaRepository;
    private final OrdenInventarioService ordenInventarioService;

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

        List<DetalleOrden> detalles = detalleOrdenRepository.findByOrdenId(orden.getId());
        for (DetalleOrden det : detalles) {
            det.setExtras(detalleExtraRepository.findByDetalleOrdenId(det.getId()));
        }
        Map<Long, Double> consumoAnterior = ordenInventarioService.calcularConsumo(detalles);

        orden.setEstado(EstadoOrden.CANCELADA);
        orden = ordenRepository.save(orden);

        Mesa mesa = orden.getMesa();
        if (mesa != null) {
            mesa.setEstado(EstadoMesa.LIBRE);
            mesaRepository.save(mesa);
        }

        ordenInventarioService.aplicarDeltaInventario(
                orden.getSucursal(),
                consumoAnterior,
                Collections.emptyMap(),
                "Cancelación Orden #" + orden.getId()
        );

        orden.setDetalles(detalles);
        return OrdenMapper.toDto(orden);
    }
}
