package com.api.apos.aplication.catalogo.modificador;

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

import com.api.apos.aplication.catalogo.modificador.dto.ModificadorDTO;
import com.api.apos.aplication.catalogo.modificador.query.GetModificadorByIdQuery;
import com.api.apos.aplication.catalogo.modificador.query.ListModificadoresByEmpresaQuery;
import com.api.apos.aplication.catalogo.modificador.usecase.AsignarModificadorProductoUseCase;
import com.api.apos.aplication.catalogo.modificador.usecase.CreateModificadorUseCase;
import com.api.apos.aplication.catalogo.modificador.usecase.DeleteModificadorUseCase;
import com.api.apos.aplication.catalogo.modificador.usecase.DesasignarModificadorProductoUseCase;
import com.api.apos.aplication.catalogo.modificador.usecase.UpdateModificadorUseCase;
import com.api.apos.helpers.ApiResponseWrapper;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/modificadores")
@RequiredArgsConstructor
public class ModificadorController {

    private final ListModificadoresByEmpresaQuery listModificadoresByEmpresaQuery;
    private final GetModificadorByIdQuery getModificadorByIdQuery;
    private final CreateModificadorUseCase createModificadorUseCase;
    private final UpdateModificadorUseCase updateModificadorUseCase;
    private final DeleteModificadorUseCase deleteModificadorUseCase;
    private final AsignarModificadorProductoUseCase asignarModificadorProductoUseCase;
    private final DesasignarModificadorProductoUseCase desasignarModificadorProductoUseCase;

    @GetMapping("/empresa/{empresaId}")
    public ResponseEntity<ApiResponseWrapper<List<ModificadorDTO>>> listByEmpresa(@PathVariable Long empresaId) {
        return ResponseEntity.ok(ApiResponseWrapper.success(listModificadoresByEmpresaQuery.execute(empresaId)));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponseWrapper<ModificadorDTO>> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponseWrapper.success(getModificadorByIdQuery.execute(id)));
    }

    @PostMapping
    public ResponseEntity<ApiResponseWrapper<ModificadorDTO>> create(@Valid @RequestBody ModificadorDTO dto) {
        ModificadorDTO created = createModificadorUseCase.execute(dto);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponseWrapper.success(created));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponseWrapper<ModificadorDTO>> update(
            @PathVariable Long id,
            @Valid @RequestBody ModificadorDTO dto) {
        return ResponseEntity.ok(ApiResponseWrapper.success(updateModificadorUseCase.execute(id, dto)));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponseWrapper<Void>> delete(@PathVariable Long id) {
        deleteModificadorUseCase.execute(id);
        return ResponseEntity.ok(ApiResponseWrapper.success(null));
    }

    @PostMapping("/{id}/productos/{productoId}")
    public ResponseEntity<ApiResponseWrapper<ModificadorDTO>> asignarProducto(
            @PathVariable Long id,
            @PathVariable Long productoId) {
        return ResponseEntity.ok(ApiResponseWrapper.success(
                asignarModificadorProductoUseCase.execute(id, productoId)));
    }

    @DeleteMapping("/{id}/productos/{productoId}")
    public ResponseEntity<ApiResponseWrapper<ModificadorDTO>> desasignarProducto(
            @PathVariable Long id,
            @PathVariable Long productoId) {
        return ResponseEntity.ok(ApiResponseWrapper.success(
                desasignarModificadorProductoUseCase.execute(id, productoId)));
    }
}
