package com.api.apos.aplication.inventario.material;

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

import com.api.apos.aplication.inventario.material.dto.MaterialDTO;
import com.api.apos.aplication.inventario.material.query.GetMaterialByIdQuery;
import com.api.apos.aplication.inventario.material.query.ListMaterialesByEmpresaQuery;
import com.api.apos.aplication.inventario.material.usecase.CreateMaterialUseCase;
import com.api.apos.aplication.inventario.material.usecase.DeleteMaterialUseCase;
import com.api.apos.aplication.inventario.material.usecase.UpdateMaterialUseCase;
import com.api.apos.helpers.ApiResponseWrapper;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/materiales")
@RequiredArgsConstructor
public class MaterialController {

    private final ListMaterialesByEmpresaQuery listMaterialesByEmpresaQuery;
    private final GetMaterialByIdQuery getMaterialByIdQuery;
    private final CreateMaterialUseCase createMaterialUseCase;
    private final UpdateMaterialUseCase updateMaterialUseCase;
    private final DeleteMaterialUseCase deleteMaterialUseCase;

    @GetMapping("/empresa/{empresaId}")
    public ResponseEntity<ApiResponseWrapper<List<MaterialDTO>>> listByEmpresa(@PathVariable Long empresaId) {
        return ResponseEntity.ok(ApiResponseWrapper.success(listMaterialesByEmpresaQuery.execute(empresaId)));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponseWrapper<MaterialDTO>> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponseWrapper.success(getMaterialByIdQuery.execute(id)));
    }

    @PostMapping
    public ResponseEntity<ApiResponseWrapper<MaterialDTO>> create(@Valid @RequestBody MaterialDTO dto) {
        MaterialDTO created = createMaterialUseCase.execute(dto);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponseWrapper.success(created));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponseWrapper<MaterialDTO>> update(
            @PathVariable Long id,
            @Valid @RequestBody MaterialDTO dto) {
        return ResponseEntity.ok(ApiResponseWrapper.success(updateMaterialUseCase.execute(id, dto)));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponseWrapper<Void>> delete(@PathVariable Long id) {
        deleteMaterialUseCase.execute(id);
        return ResponseEntity.ok(ApiResponseWrapper.success(null));
    }
}
