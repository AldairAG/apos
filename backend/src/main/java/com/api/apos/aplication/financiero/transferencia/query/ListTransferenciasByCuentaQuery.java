package com.api.apos.aplication.financiero.transferencia.query;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.api.apos.aplication.financiero.transferencia.TransferenciaMapper;
import com.api.apos.aplication.financiero.transferencia.dto.TransferenciaDTO;
import com.api.apos.domain.financiero.transferencia.TransferenciaRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class ListTransferenciasByCuentaQuery {

    private final TransferenciaRepository transferenciaRepository;

    @Transactional(readOnly = true)
    public List<TransferenciaDTO> execute(Long cuentaId) {
        return transferenciaRepository.findByCuentaOrigenIdOrCuentaDestinoId(cuentaId, cuentaId).stream()
                .map(TransferenciaMapper::toDto)
                .toList();
    }
}
