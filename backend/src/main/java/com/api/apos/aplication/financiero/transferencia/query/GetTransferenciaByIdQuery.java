package com.api.apos.aplication.financiero.transferencia.query;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.api.apos.aplication.financiero.transferencia.TransferenciaMapper;
import com.api.apos.aplication.financiero.transferencia.dto.TransferenciaDTO;
import com.api.apos.domain.financiero.transferencia.Transferencia;
import com.api.apos.domain.financiero.transferencia.TransferenciaRepository;
import com.api.apos.domain.financiero.transferencia.errors.TransferenciaErrors;
import com.api.apos.middleware.AppException;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class GetTransferenciaByIdQuery {

    private final TransferenciaRepository transferenciaRepository;

    @Transactional(readOnly = true)
    public TransferenciaDTO execute(Long id) {
        Transferencia transferencia = transferenciaRepository.findById(id)
                .orElseThrow(() -> new AppException(TransferenciaErrors.TRANSFERENCIA_NOT_FOUND));
        return TransferenciaMapper.toDto(transferencia);
    }
}
