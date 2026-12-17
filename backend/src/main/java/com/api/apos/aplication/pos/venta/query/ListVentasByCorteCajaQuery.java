package com.api.apos.aplication.pos.venta.query;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.api.apos.aplication.pos.venta.VentaMapper;
import com.api.apos.aplication.pos.venta.dto.VentaDTO;
import com.api.apos.domain.pos.venta.VentaRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class ListVentasByCorteCajaQuery {

    private final VentaRepository ventaRepository;

    @Transactional(readOnly = true)
    public List<VentaDTO> execute(Long corteCajaId) {
        return ventaRepository.findByCorteCajaIdOrderByFechaVentaDesc(corteCajaId)
                .stream()
                .map(VentaMapper::toDto)
                .toList();
    }
}
