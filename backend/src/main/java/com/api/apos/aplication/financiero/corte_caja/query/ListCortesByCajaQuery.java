package com.api.apos.aplication.financiero.corte_caja.query;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.api.apos.aplication.financiero.corte_caja.CorteCajaMapper;
import com.api.apos.aplication.financiero.corte_caja.dto.CorteCajaDTO;
import com.api.apos.domain.financiero.corte_caja.CorteCajaRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class ListCortesByCajaQuery {

    private final CorteCajaRepository corteCajaRepository;

    @Transactional(readOnly = true)
    public List<CorteCajaDTO> execute(Long cajaId) {
        return corteCajaRepository.findByCajaIdOrderByIdDesc(cajaId).stream()
                .map(CorteCajaMapper::toDto)
                .toList();
    }
}
