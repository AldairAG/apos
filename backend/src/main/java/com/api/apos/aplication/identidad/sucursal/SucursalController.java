package com.api.apos.aplication.identidad.sucursal;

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

import com.api.apos.aplication.identidad.sucursal.dto.SucursalDTO;
import com.api.apos.aplication.identidad.sucursal.query.GetSucursalByIdQuery;
import com.api.apos.aplication.identidad.sucursal.query.ListSucursalesByEmpresaQuery;
import com.api.apos.aplication.identidad.sucursal.usecase.CreateSucursalUseCase;
import com.api.apos.aplication.identidad.sucursal.usecase.DeleteSucursalUseCase;
import com.api.apos.aplication.identidad.sucursal.usecase.UpdateSucursalUseCase;
import com.api.apos.domain.identidad.auth.AuthService;
import com.api.apos.helpers.ApiResponseWrapper;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/sucursales")
@RequiredArgsConstructor
public class SucursalController {

    private final GetSucursalByIdQuery getSucursalByIdQuery;
    private final ListSucursalesByEmpresaQuery listSucursalesByEmpresaQuery;
    private final CreateSucursalUseCase createSucursalUseCase;
    private final UpdateSucursalUseCase updateSucursalUseCase;
    private final DeleteSucursalUseCase deleteSucursalUseCase;
    private final AuthService authService;

    @GetMapping
    public ResponseEntity<ApiResponseWrapper<List<SucursalDTO>>> listByCurrentEmpresa() {
        Long empresaId = authService.getCurrentEmpresaId();
        return ResponseEntity.ok(ApiResponseWrapper.success(listSucursalesByEmpresaQuery.execute(empresaId)));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponseWrapper<SucursalDTO>> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponseWrapper.success(getSucursalByIdQuery.execute(id)));
    }

    @GetMapping("/empresa/{empresaId}")
    public ResponseEntity<ApiResponseWrapper<List<SucursalDTO>>> listByEmpresa(@PathVariable Long empresaId) {
        return ResponseEntity.ok(ApiResponseWrapper.success(listSucursalesByEmpresaQuery.execute(empresaId)));
    }

    @PostMapping
    public ResponseEntity<ApiResponseWrapper<SucursalDTO>> create(@Valid @RequestBody SucursalDTO dto) {
        SucursalDTO created = createSucursalUseCase.execute(dto);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponseWrapper.success(created));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponseWrapper<SucursalDTO>> update(
            @PathVariable Long id,
            @Valid @RequestBody SucursalDTO dto) {
        return ResponseEntity.ok(ApiResponseWrapper.success(updateSucursalUseCase.execute(id, dto)));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponseWrapper<Void>> delete(@PathVariable Long id) {
        deleteSucursalUseCase.execute(id);
        return ResponseEntity.ok(ApiResponseWrapper.success(null));
    }
}
