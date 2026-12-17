package com.api.apos.aplication.pos.orden.query;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.api.apos.aplication.pos.orden.OrdenMapper;
import com.api.apos.aplication.pos.orden.dto.OrdenDTO;
import com.api.apos.domain.pos.orden.Orden;
import com.api.apos.domain.pos.orden.OrdenRepository;
import com.api.apos.domain.pos.orden.errors.OrdenErrors;
import com.api.apos.middleware.AppException;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class GetOrdenByIdQuery {

    private final OrdenRepository ordenRepository;

    @Transactional(readOnly = true)
    public OrdenDTO execute(Long id) {
        Orden orden = ordenRepository.findById(id)
                .orElseThrow(() -> new AppException(OrdenErrors.ORDEN_NOT_FOUND));
        return OrdenMapper.toDto(orden);
    }
}
