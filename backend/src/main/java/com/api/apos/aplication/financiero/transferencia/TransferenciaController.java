package com.api.apos.aplication.financiero.transferencia;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.api.apos.aplication.financiero.transferencia.dto.RegistrarTransferenciaRequest;
import com.api.apos.aplication.financiero.transferencia.dto.TransferenciaDTO;
import com.api.apos.aplication.financiero.transferencia.query.GetTransferenciaByIdQuery;
import com.api.apos.aplication.financiero.transferencia.query.ListTransferenciasByCuentaQuery;
import com.api.apos.aplication.financiero.transferencia.usecase.RegistrarTransferenciaUseCase;
import com.api.apos.helpers.ApiResponseWrapper;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/transferencias")
@RequiredArgsConstructor
public class TransferenciaController {

    private final ListTransferenciasByCuentaQuery listTransferenciasByCuentaQuery;
    private final GetTransferenciaByIdQuery getTransferenciaByIdQuery;
    private final RegistrarTransferenciaUseCase registrarTransferenciaUseCase;

    @GetMapping("/cuenta/{cuentaId}")
    public ResponseEntity<ApiResponseWrapper<List<TransferenciaDTO>>> listByCuenta(@PathVariable Long cuentaId) {
        return ResponseEntity.ok(ApiResponseWrapper.success(listTransferenciasByCuentaQuery.execute(cuentaId)));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponseWrapper<TransferenciaDTO>> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponseWrapper.success(getTransferenciaByIdQuery.execute(id)));
    }

    @PostMapping
    public ResponseEntity<ApiResponseWrapper<TransferenciaDTO>> registrar(
            @Valid @RequestBody RegistrarTransferenciaRequest request) {
        TransferenciaDTO created = registrarTransferenciaUseCase.execute(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponseWrapper.success(created));
    }
}
