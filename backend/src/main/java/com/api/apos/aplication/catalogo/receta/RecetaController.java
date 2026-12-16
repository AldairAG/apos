package com.api.apos.aplication.catalogo.receta;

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

import com.api.apos.aplication.catalogo.receta.dto.RecetaDTO;
import com.api.apos.aplication.catalogo.receta.query.GetRecetaByIdQuery;
import com.api.apos.aplication.catalogo.receta.query.ListRecetasByEmpresaQuery;
import com.api.apos.aplication.catalogo.receta.usecase.CreateRecetaUseCase;
import com.api.apos.aplication.catalogo.receta.usecase.DeleteRecetaUseCase;
import com.api.apos.aplication.catalogo.receta.usecase.RecalcularCostoRecetaUseCase;
import com.api.apos.aplication.catalogo.receta.usecase.UpdateRecetaUseCase;
import com.api.apos.helpers.ApiResponseWrapper;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/recetas")
@RequiredArgsConstructor
public class RecetaController {

    private final ListRecetasByEmpresaQuery listRecetasByEmpresaQuery;
    private final GetRecetaByIdQuery getRecetaByIdQuery;
    private final CreateRecetaUseCase createRecetaUseCase;
    private final UpdateRecetaUseCase updateRecetaUseCase;
    private final DeleteRecetaUseCase deleteRecetaUseCase;
    private final RecalcularCostoRecetaUseCase recalcularCostoRecetaUseCase;

    @GetMapping("/empresa/{empresaId}")
    public ResponseEntity<ApiResponseWrapper<List<RecetaDTO>>> listByEmpresa(@PathVariable Long empresaId) {
        return ResponseEntity.ok(ApiResponseWrapper.success(listRecetasByEmpresaQuery.execute(empresaId)));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponseWrapper<RecetaDTO>> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponseWrapper.success(getRecetaByIdQuery.execute(id)));
    }

    @PostMapping
    public ResponseEntity<ApiResponseWrapper<RecetaDTO>> create(@Valid @RequestBody RecetaDTO dto) {
        RecetaDTO created = createRecetaUseCase.execute(dto);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponseWrapper.success(created));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponseWrapper<RecetaDTO>> update(
            @PathVariable Long id,
            @Valid @RequestBody RecetaDTO dto) {
        return ResponseEntity.ok(ApiResponseWrapper.success(updateRecetaUseCase.execute(id, dto)));
    }

    @PostMapping("/{id}/recalcular-costo")
    public ResponseEntity<ApiResponseWrapper<RecetaDTO>> recalcularCosto(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponseWrapper.success(recalcularCostoRecetaUseCase.execute(id)));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponseWrapper<Void>> delete(@PathVariable Long id) {
        deleteRecetaUseCase.execute(id);
        return ResponseEntity.ok(ApiResponseWrapper.success(null));
    }
}
