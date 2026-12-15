package com.api.apos.aplication.identidad.empresa;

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

import com.api.apos.aplication.identidad.empresa.dto.EmpresaDTO;
import com.api.apos.aplication.identidad.empresa.dto.UnirseEmpresaRequest;
import com.api.apos.aplication.identidad.empresa.query.GetEmpresaByIdQuery;
import com.api.apos.aplication.identidad.empresa.query.ListEmpresasQuery;
import com.api.apos.aplication.identidad.empresa.usecase.CreateEmpresaUseCase;
import com.api.apos.aplication.identidad.empresa.usecase.DeleteEmpresaUseCase;
import com.api.apos.aplication.identidad.empresa.usecase.JoinEmpresaByCodigoUseCase;
import com.api.apos.aplication.identidad.empresa.usecase.UpdateEmpresaUseCase;
import com.api.apos.helpers.ApiResponseWrapper;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/empresas")
@RequiredArgsConstructor
public class EmpresaController {

    private final ListEmpresasQuery listEmpresasQuery;
    private final GetEmpresaByIdQuery getEmpresaByIdQuery;
    private final CreateEmpresaUseCase createEmpresaUseCase;
    private final JoinEmpresaByCodigoUseCase joinEmpresaByCodigoUseCase;
    private final UpdateEmpresaUseCase updateEmpresaUseCase;
    private final DeleteEmpresaUseCase deleteEmpresaUseCase;

    @GetMapping
    public ResponseEntity<ApiResponseWrapper<List<EmpresaDTO>>> listAll() {
        return ResponseEntity.ok(ApiResponseWrapper.success(listEmpresasQuery.execute()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponseWrapper<EmpresaDTO>> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponseWrapper.success(getEmpresaByIdQuery.execute(id)));
    }

    @PostMapping
    public ResponseEntity<ApiResponseWrapper<EmpresaDTO>> create(@Valid @RequestBody EmpresaDTO dto) {
        EmpresaDTO created = createEmpresaUseCase.execute(dto);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponseWrapper.success(created));
    }

    @PostMapping("/unirse")
    public ResponseEntity<ApiResponseWrapper<EmpresaDTO>> joinByCodigo(
            @Valid @RequestBody UnirseEmpresaRequest request) {
        EmpresaDTO empresa = joinEmpresaByCodigoUseCase.execute(request);
        return ResponseEntity.ok(ApiResponseWrapper.success(empresa));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponseWrapper<EmpresaDTO>> update(
            @PathVariable Long id,
            @Valid @RequestBody EmpresaDTO dto) {
        return ResponseEntity.ok(ApiResponseWrapper.success(updateEmpresaUseCase.execute(id, dto)));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponseWrapper<Void>> delete(@PathVariable Long id) {
        deleteEmpresaUseCase.execute(id);
        return ResponseEntity.ok(ApiResponseWrapper.success(null));
    }
}
