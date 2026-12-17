package com.api.apos.aplication.catalogo.producto;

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

import com.api.apos.aplication.catalogo.producto.dto.ProductoDTO;
import com.api.apos.aplication.catalogo.producto.query.GetProductoByIdQuery;
import com.api.apos.aplication.catalogo.producto.query.ListProductosByEmpresaQuery;
import com.api.apos.aplication.catalogo.producto.usecase.CreateProductoUseCase;
import com.api.apos.aplication.catalogo.producto.usecase.DeleteProductoUseCase;
import com.api.apos.aplication.catalogo.producto.usecase.RecalcularCostoProductoUseCase;
import com.api.apos.aplication.catalogo.producto.usecase.UpdateProductoUseCase;
import com.api.apos.helpers.ApiResponseWrapper;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/productos")
@RequiredArgsConstructor
public class ProductoController {

    private final ListProductosByEmpresaQuery listProductosByEmpresaQuery;
    private final GetProductoByIdQuery getProductoByIdQuery;
    private final CreateProductoUseCase createProductoUseCase;
    private final UpdateProductoUseCase updateProductoUseCase;
    private final DeleteProductoUseCase deleteProductoUseCase;
    private final RecalcularCostoProductoUseCase recalcularCostoProductoUseCase;

    @GetMapping("/empresa/{empresaId}")
    public ResponseEntity<ApiResponseWrapper<List<ProductoDTO>>> listByEmpresa(@PathVariable Long empresaId) {
        return ResponseEntity.ok(ApiResponseWrapper.success(listProductosByEmpresaQuery.execute(empresaId)));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponseWrapper<ProductoDTO>> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponseWrapper.success(getProductoByIdQuery.execute(id)));
    }

    @PostMapping
    public ResponseEntity<ApiResponseWrapper<ProductoDTO>> create(@Valid @RequestBody ProductoDTO dto) {
        ProductoDTO created = createProductoUseCase.execute(dto);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponseWrapper.success(created));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponseWrapper<ProductoDTO>> update(
            @PathVariable Long id,
            @Valid @RequestBody ProductoDTO dto) {
        return ResponseEntity.ok(ApiResponseWrapper.success(updateProductoUseCase.execute(id, dto)));
    }

    @PostMapping("/{id}/recalcular-costo")
    public ResponseEntity<ApiResponseWrapper<ProductoDTO>> recalcularCosto(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponseWrapper.success(recalcularCostoProductoUseCase.execute(id)));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponseWrapper<Void>> delete(@PathVariable Long id) {
        deleteProductoUseCase.execute(id);
        return ResponseEntity.ok(ApiResponseWrapper.success(null));
    }
}
