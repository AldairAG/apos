package com.api.apos.aplication.financiero.cuenta;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.api.apos.aplication.financiero.cuenta.dto.CuentaDTO;
import com.api.apos.aplication.financiero.cuenta.query.GetCuentaByIdQuery;
import com.api.apos.aplication.financiero.cuenta.query.ListCuentasByEmpresaQuery;
import com.api.apos.aplication.financiero.cuenta.usecase.CreateCuentaUseCase;
import com.api.apos.aplication.financiero.cuenta.usecase.DeleteCuentaUseCase;
import com.api.apos.aplication.financiero.cuenta.usecase.UpdateCuentaUseCase;
import com.api.apos.helpers.ApiResponseWrapper;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/cuentas")
@RequiredArgsConstructor
public class CuentaController {

    private final ListCuentasByEmpresaQuery listCuentasByEmpresaQuery;
    private final GetCuentaByIdQuery getCuentaByIdQuery;
    private final CreateCuentaUseCase createCuentaUseCase;
    private final UpdateCuentaUseCase updateCuentaUseCase;
    private final DeleteCuentaUseCase deleteCuentaUseCase;

    @GetMapping("/empresa/{empresaId}")
    public ResponseEntity<ApiResponseWrapper<List<CuentaDTO>>> listByEmpresa(@PathVariable Long empresaId) {
        return ResponseEntity.ok(ApiResponseWrapper.success(listCuentasByEmpresaQuery.execute(empresaId)));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponseWrapper<CuentaDTO>> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponseWrapper.success(getCuentaByIdQuery.execute(id)));
    }

    @PostMapping
    public ResponseEntity<ApiResponseWrapper<CuentaDTO>> create(@Valid @RequestBody CuentaDTO dto) {
        CuentaDTO created = createCuentaUseCase.execute(dto);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponseWrapper.success(created));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponseWrapper<CuentaDTO>> update(
            @PathVariable Long id,
            @Valid @RequestBody CuentaDTO dto) {
        return ResponseEntity.ok(ApiResponseWrapper.success(updateCuentaUseCase.execute(id, dto)));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponseWrapper<Void>> delete(@PathVariable Long id) {
        deleteCuentaUseCase.execute(id);
        return ResponseEntity.ok(ApiResponseWrapper.success(null));
    }
}
