package com.api.apos.aplication.financiero.ingreso.query;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.api.apos.aplication.financiero.ingreso.IngresoMapper;
import com.api.apos.aplication.financiero.ingreso.dto.IngresoDTO;
import com.api.apos.domain.financiero.ingreso.IngresoRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class ListIngresosByCuentaQuery {

    private final IngresoRepository ingresoRepository;

    @Transactional(readOnly = true)
    public List<IngresoDTO> execute(Long cuentaId) {
        return ingresoRepository.findByCuentaId(cuentaId).stream()
                .map(IngresoMapper::toDto)
                .toList();
    }
}
