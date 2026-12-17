package com.api.apos.aplication.financiero.caja;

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

import com.api.apos.aplication.financiero.caja.dto.AbrirCajaRequest;
import com.api.apos.aplication.financiero.caja.dto.CajaDTO;
import com.api.apos.aplication.financiero.caja.dto.CerrarCajaRequest;
import com.api.apos.aplication.financiero.caja.query.GetCajaByIdQuery;
import com.api.apos.aplication.financiero.caja.query.ListCajasBySucursalQuery;
import com.api.apos.aplication.financiero.caja.usecase.AbrirCajaUseCase;
import com.api.apos.aplication.financiero.caja.usecase.CerrarCajaUseCase;
import com.api.apos.aplication.financiero.caja.usecase.CreateCajaUseCase;
import com.api.apos.aplication.financiero.caja.usecase.DeleteCajaUseCase;
import com.api.apos.aplication.financiero.caja.usecase.UpdateCajaUseCase;
import com.api.apos.aplication.financiero.corte_caja.dto.CorteCajaDTO;
import com.api.apos.helpers.ApiResponseWrapper;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/cajas")
@RequiredArgsConstructor
public class CajaController {

    private final ListCajasBySucursalQuery listCajasBySucursalQuery;
    private final GetCajaByIdQuery getCajaByIdQuery;
    private final CreateCajaUseCase createCajaUseCase;
    private final UpdateCajaUseCase updateCajaUseCase;
    private final DeleteCajaUseCase deleteCajaUseCase;
    private final AbrirCajaUseCase abrirCajaUseCase;
    private final CerrarCajaUseCase cerrarCajaUseCase;

    @GetMapping("/sucursal/{sucursalId}")
    public ResponseEntity<ApiResponseWrapper<List<CajaDTO>>> listBySucursal(@PathVariable Long sucursalId) {
        return ResponseEntity.ok(ApiResponseWrapper.success(listCajasBySucursalQuery.execute(sucursalId)));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponseWrapper<CajaDTO>> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponseWrapper.success(getCajaByIdQuery.execute(id)));
    }

    @PostMapping
    public ResponseEntity<ApiResponseWrapper<CajaDTO>> create(@Valid @RequestBody CajaDTO dto) {
        CajaDTO created = createCajaUseCase.execute(dto);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponseWrapper.success(created));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponseWrapper<CajaDTO>> update(
            @PathVariable Long id,
            @Valid @RequestBody CajaDTO dto) {
        return ResponseEntity.ok(ApiResponseWrapper.success(updateCajaUseCase.execute(id, dto)));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponseWrapper<Void>> delete(@PathVariable Long id) {
        deleteCajaUseCase.execute(id);
        return ResponseEntity.ok(ApiResponseWrapper.success(null));
    }

    @PostMapping("/{id}/abrir")
    public ResponseEntity<ApiResponseWrapper<CajaDTO>> abrir(
            @PathVariable Long id,
            @Valid @RequestBody AbrirCajaRequest request) {
        return ResponseEntity.ok(ApiResponseWrapper.success(abrirCajaUseCase.execute(id, request)));
    }

    @PostMapping("/{id}/cerrar")
    public ResponseEntity<ApiResponseWrapper<CorteCajaDTO>> cerrar(
            @PathVariable Long id,
            @Valid @RequestBody(required = false) CerrarCajaRequest request) {
        return ResponseEntity.ok(ApiResponseWrapper.success(cerrarCajaUseCase.execute(id, request)));
    }
}
