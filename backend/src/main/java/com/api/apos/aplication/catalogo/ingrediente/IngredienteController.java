package com.api.apos.aplication.catalogo.ingrediente;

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

import com.api.apos.aplication.catalogo.ingrediente.dto.IngredienteDTO;
import com.api.apos.aplication.catalogo.ingrediente.query.GetIngredienteByIdQuery;
import com.api.apos.aplication.catalogo.ingrediente.query.ListIngredientesByProductoQuery;
import com.api.apos.aplication.catalogo.ingrediente.query.ListIngredientesByRecetaQuery;
import com.api.apos.aplication.catalogo.ingrediente.usecase.CreateIngredienteUseCase;
import com.api.apos.aplication.catalogo.ingrediente.usecase.DeleteIngredienteUseCase;
import com.api.apos.aplication.catalogo.ingrediente.usecase.UpdateIngredienteUseCase;
import com.api.apos.helpers.ApiResponseWrapper;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/ingredientes")
@RequiredArgsConstructor
public class IngredienteController {

    private final ListIngredientesByProductoQuery listIngredientesByProductoQuery;
    private final ListIngredientesByRecetaQuery listIngredientesByRecetaQuery;
    private final GetIngredienteByIdQuery getIngredienteByIdQuery;
    private final CreateIngredienteUseCase createIngredienteUseCase;
    private final UpdateIngredienteUseCase updateIngredienteUseCase;
    private final DeleteIngredienteUseCase deleteIngredienteUseCase;

    @GetMapping("/producto/{productoId}")
    public ResponseEntity<ApiResponseWrapper<List<IngredienteDTO>>> listByProducto(@PathVariable Long productoId) {
        return ResponseEntity.ok(ApiResponseWrapper.success(listIngredientesByProductoQuery.execute(productoId)));
    }

    @GetMapping("/receta/{recetaId}")
    public ResponseEntity<ApiResponseWrapper<List<IngredienteDTO>>> listByReceta(@PathVariable Long recetaId) {
        return ResponseEntity.ok(ApiResponseWrapper.success(listIngredientesByRecetaQuery.execute(recetaId)));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponseWrapper<IngredienteDTO>> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponseWrapper.success(getIngredienteByIdQuery.execute(id)));
    }

    @PostMapping
    public ResponseEntity<ApiResponseWrapper<IngredienteDTO>> create(@Valid @RequestBody IngredienteDTO dto) {
        IngredienteDTO created = createIngredienteUseCase.execute(dto);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponseWrapper.success(created));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponseWrapper<IngredienteDTO>> update(
            @PathVariable Long id,
            @Valid @RequestBody IngredienteDTO dto) {
        return ResponseEntity.ok(ApiResponseWrapper.success(updateIngredienteUseCase.execute(id, dto)));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponseWrapper<Void>> delete(@PathVariable Long id) {
        deleteIngredienteUseCase.execute(id);
        return ResponseEntity.ok(ApiResponseWrapper.success(null));
    }
}
