package com.api.apos.aplication.financiero.caja.query;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.api.apos.aplication.financiero.caja.CajaMapper;
import com.api.apos.aplication.financiero.caja.dto.CajaDTO;
import com.api.apos.domain.financiero.caja.CajaRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class ListCajasBySucursalQuery {

    private final CajaRepository cajaRepository;

    @Transactional(readOnly = true)
    public List<CajaDTO> execute(Long sucursalId) {
        return cajaRepository.findBySucursalId(sucursalId).stream()
                .map(CajaMapper::toDto)
                .toList();
    }
}
