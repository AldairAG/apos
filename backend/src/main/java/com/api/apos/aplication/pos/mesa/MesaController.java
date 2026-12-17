package com.api.apos.aplication.pos.mesa;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.api.apos.aplication.pos.mesa.dto.CambiarEstadoMesaRequest;
import com.api.apos.aplication.pos.mesa.dto.MesaDTO;
import com.api.apos.aplication.pos.mesa.query.GetMesaByIdQuery;
import com.api.apos.aplication.pos.mesa.query.ListMesasBySucursalQuery;
import com.api.apos.aplication.pos.mesa.usecase.CambiarEstadoMesaUseCase;
import com.api.apos.aplication.pos.mesa.usecase.CreateMesaUseCase;
import com.api.apos.aplication.pos.mesa.usecase.DeleteMesaUseCase;
import com.api.apos.aplication.pos.mesa.usecase.UpdateMesaUseCase;
import com.api.apos.helpers.ApiResponseWrapper;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/mesas")
@RequiredArgsConstructor
public class MesaController {

    private final ListMesasBySucursalQuery listMesasBySucursalQuery;
    private final GetMesaByIdQuery getMesaByIdQuery;
    private final CreateMesaUseCase createMesaUseCase;
    private final UpdateMesaUseCase updateMesaUseCase;
    private final CambiarEstadoMesaUseCase cambiarEstadoMesaUseCase;
    private final DeleteMesaUseCase deleteMesaUseCase;

    @GetMapping("/sucursal/{sucursalId}")
    public ResponseEntity<ApiResponseWrapper<List<MesaDTO>>> listBySucursal(@PathVariable Long sucursalId) {
        return ResponseEntity.ok(ApiResponseWrapper.success(listMesasBySucursalQuery.execute(sucursalId)));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponseWrapper<MesaDTO>> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponseWrapper.success(getMesaByIdQuery.execute(id)));
    }

    @PostMapping
    public ResponseEntity<ApiResponseWrapper<MesaDTO>> create(@Valid @RequestBody MesaDTO dto) {
        MesaDTO created = createMesaUseCase.execute(dto);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponseWrapper.success(created));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponseWrapper<MesaDTO>> update(
            @PathVariable Long id,
            @Valid @RequestBody MesaDTO dto) {
        return ResponseEntity.ok(ApiResponseWrapper.success(updateMesaUseCase.execute(id, dto)));
    }

    @PatchMapping("/{id}/estado")
    public ResponseEntity<ApiResponseWrapper<MesaDTO>> cambiarEstado(
            @PathVariable Long id,
            @Valid @RequestBody CambiarEstadoMesaRequest request) {
        return ResponseEntity.ok(ApiResponseWrapper.success(cambiarEstadoMesaUseCase.execute(id, request)));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponseWrapper<Void>> delete(@PathVariable Long id) {
        deleteMesaUseCase.execute(id);
        return ResponseEntity.ok(ApiResponseWrapper.success(null));
    }
}
