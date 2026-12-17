package com.api.apos.aplication.pos.venta.query;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.api.apos.aplication.pos.venta.VentaMapper;
import com.api.apos.aplication.pos.venta.dto.VentaDTO;
import com.api.apos.domain.pos.venta.Venta;
import com.api.apos.domain.pos.venta.VentaRepository;
import com.api.apos.domain.pos.venta.errors.VentaErrors;
import com.api.apos.middleware.AppException;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class GetVentaByIdQuery {

    private final VentaRepository ventaRepository;

    @Transactional(readOnly = true)
    public VentaDTO execute(Long id) {
        Venta venta = ventaRepository.findById(id)
                .orElseThrow(() -> new AppException(VentaErrors.VENTA_NOT_FOUND));
        return VentaMapper.toDto(venta);
    }
}
