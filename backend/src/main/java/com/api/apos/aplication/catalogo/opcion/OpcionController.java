package com.api.apos.aplication.catalogo.opcion;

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

import com.api.apos.aplication.catalogo.opcion.dto.OpcionDTO;
import com.api.apos.aplication.catalogo.opcion.query.GetOpcionByIdQuery;
import com.api.apos.aplication.catalogo.opcion.query.ListOpcionesByModificadorQuery;
import com.api.apos.aplication.catalogo.opcion.usecase.CreateOpcionUseCase;
import com.api.apos.aplication.catalogo.opcion.usecase.DeleteOpcionUseCase;
import com.api.apos.aplication.catalogo.opcion.usecase.UpdateOpcionUseCase;
import com.api.apos.helpers.ApiResponseWrapper;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/opciones")
@RequiredArgsConstructor
public class OpcionController {

    private final ListOpcionesByModificadorQuery listOpcionesByModificadorQuery;
    private final GetOpcionByIdQuery getOpcionByIdQuery;
    private final CreateOpcionUseCase createOpcionUseCase;
    private final UpdateOpcionUseCase updateOpcionUseCase;
    private final DeleteOpcionUseCase deleteOpcionUseCase;

    @GetMapping("/modificador/{modificadorId}")
    public ResponseEntity<ApiResponseWrapper<List<OpcionDTO>>> listByModificador(@PathVariable Long modificadorId) {
        return ResponseEntity.ok(ApiResponseWrapper.success(listOpcionesByModificadorQuery.execute(modificadorId)));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponseWrapper<OpcionDTO>> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponseWrapper.success(getOpcionByIdQuery.execute(id)));
    }

    @PostMapping
    public ResponseEntity<ApiResponseWrapper<OpcionDTO>> create(@Valid @RequestBody OpcionDTO dto) {
        OpcionDTO created = createOpcionUseCase.execute(dto);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponseWrapper.success(created));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponseWrapper<OpcionDTO>> update(
            @PathVariable Long id,
            @Valid @RequestBody OpcionDTO dto) {
        return ResponseEntity.ok(ApiResponseWrapper.success(updateOpcionUseCase.execute(id, dto)));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponseWrapper<Void>> delete(@PathVariable Long id) {
        deleteOpcionUseCase.execute(id);
        return ResponseEntity.ok(ApiResponseWrapper.success(null));
    }
}
