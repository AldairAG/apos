package com.api.apos.aplication.pos.orden;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.api.apos.aplication.pos.orden.dto.CatalogoPosCategoriaDTO;
import com.api.apos.aplication.pos.orden.dto.CobrarOrdenRequest;
import com.api.apos.aplication.pos.orden.dto.CreateOrdenRequest;
import com.api.apos.aplication.pos.orden.dto.OrdenDTO;
import com.api.apos.aplication.pos.orden.dto.UpdateOrdenRequest;
import com.api.apos.aplication.pos.orden.query.GetCatalogoPosByEmpresaQuery;
import com.api.apos.aplication.pos.orden.query.GetOrdenByIdQuery;
import com.api.apos.aplication.pos.orden.query.ListOrdenesBySucursalQuery;
import com.api.apos.aplication.pos.orden.usecase.AvanzarEstadoOrdenUseCase;
import com.api.apos.aplication.pos.orden.usecase.CancelarOrdenUseCase;
import com.api.apos.aplication.pos.orden.usecase.CobrarOrdenUseCase;
import com.api.apos.aplication.pos.orden.usecase.CreateOrdenUseCase;
import com.api.apos.aplication.pos.orden.usecase.UpdateOrdenUseCase;
import com.api.apos.domain.pos.orden.enums.EstadoOrden;
import com.api.apos.helpers.ApiResponseWrapper;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/ordenes")
@RequiredArgsConstructor
public class OrdenController {

    private final ListOrdenesBySucursalQuery listOrdenesBySucursalQuery;
    private final GetOrdenByIdQuery getOrdenByIdQuery;
    private final GetCatalogoPosByEmpresaQuery getCatalogoPosByEmpresaQuery;
    private final CreateOrdenUseCase createOrdenUseCase;
    private final UpdateOrdenUseCase updateOrdenUseCase;
    private final AvanzarEstadoOrdenUseCase avanzarEstadoOrdenUseCase;
    private final CancelarOrdenUseCase cancelarOrdenUseCase;
    private final CobrarOrdenUseCase cobrarOrdenUseCase;

    @GetMapping("/catalogo/{empresaId}")
    public ResponseEntity<ApiResponseWrapper<List<CatalogoPosCategoriaDTO>>> getCatalogo(@PathVariable Long empresaId) {
        return ResponseEntity.ok(ApiResponseWrapper.success(getCatalogoPosByEmpresaQuery.execute(empresaId)));
    }

    @GetMapping("/sucursal/{sucursalId}")
    public ResponseEntity<ApiResponseWrapper<List<OrdenDTO>>> listBySucursal(
            @PathVariable Long sucursalId,
            @RequestParam(required = false) EstadoOrden estado) {
        return ResponseEntity.ok(ApiResponseWrapper.success(listOrdenesBySucursalQuery.execute(sucursalId, estado)));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponseWrapper<OrdenDTO>> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponseWrapper.success(getOrdenByIdQuery.execute(id)));
    }

    @PostMapping
    public ResponseEntity<ApiResponseWrapper<OrdenDTO>> create(@Valid @RequestBody CreateOrdenRequest request) {
        OrdenDTO created = createOrdenUseCase.execute(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponseWrapper.success(created));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponseWrapper<OrdenDTO>> update(
            @PathVariable Long id,
            @Valid @RequestBody UpdateOrdenRequest request) {
        return ResponseEntity.ok(ApiResponseWrapper.success(updateOrdenUseCase.execute(id, request)));
    }

    @PatchMapping("/{id}/avanzar-estado")
    public ResponseEntity<ApiResponseWrapper<OrdenDTO>> avanzarEstado(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponseWrapper.success(avanzarEstadoOrdenUseCase.execute(id)));
    }

    @PatchMapping("/{id}/cancelar")
    public ResponseEntity<ApiResponseWrapper<OrdenDTO>> cancelar(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponseWrapper.success(cancelarOrdenUseCase.execute(id)));
    }

    @PostMapping("/{id}/cobrar")
    public ResponseEntity<ApiResponseWrapper<OrdenDTO>> cobrar(
            @PathVariable Long id,
            @Valid @RequestBody CobrarOrdenRequest request) {
        return ResponseEntity.ok(ApiResponseWrapper.success(cobrarOrdenUseCase.execute(id, request)));
    }
}
