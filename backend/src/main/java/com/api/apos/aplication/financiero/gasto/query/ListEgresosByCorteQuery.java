package com.api.apos.aplication.financiero.gasto.query;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.api.apos.aplication.financiero.gasto.EgresoMapper;
import com.api.apos.aplication.financiero.gasto.dto.EgresoDTO;
import com.api.apos.domain.financiero.gasto.EgresoRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class ListEgresosByCorteQuery {

    private final EgresoRepository egresoRepository;

    @Transactional(readOnly = true)
    public List<EgresoDTO> execute(Long corteCajaId) {
        return egresoRepository.findByCorteCajaId(corteCajaId).stream()
                .map(EgresoMapper::toDto)
                .toList();
    }
}
