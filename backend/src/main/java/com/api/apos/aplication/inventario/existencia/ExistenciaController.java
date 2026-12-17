package com.api.apos.aplication.inventario.existencia;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.api.apos.aplication.inventario.existencia.dto.AjustarExistenciaRequest;
import com.api.apos.aplication.inventario.existencia.dto.ElaborarRecetaRequest;
import com.api.apos.aplication.inventario.existencia.dto.ExistenciaDTO;
import com.api.apos.aplication.inventario.existencia.dto.MovimientoInventarioDTO;
import com.api.apos.aplication.inventario.existencia.dto.UpdateExistenciaMinimaRequest;
import com.api.apos.aplication.inventario.existencia.query.GetExistenciaByIdQuery;
import com.api.apos.aplication.inventario.existencia.query.ListExistenciasBySucursalQuery;
import com.api.apos.aplication.inventario.existencia.query.ListMovimientosInventarioBySucursalQuery;
import com.api.apos.aplication.inventario.existencia.usecase.AjustarExistenciaUseCase;
import com.api.apos.aplication.inventario.existencia.usecase.CreateExistenciaUseCase;
import com.api.apos.aplication.inventario.existencia.usecase.ElaborarRecetaUseCase;
import com.api.apos.aplication.inventario.existencia.usecase.UpdateExistenciaMinimaUseCase;
import com.api.apos.helpers.ApiResponseWrapper;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/existencias")
@RequiredArgsConstructor
public class ExistenciaController {

    private final ListExistenciasBySucursalQuery listExistenciasBySucursalQuery;
    private final ListMovimientosInventarioBySucursalQuery listMovimientosInventarioBySucursalQuery;
    private final GetExistenciaByIdQuery getExistenciaByIdQuery;
    private final CreateExistenciaUseCase createExistenciaUseCase;
    private final AjustarExistenciaUseCase ajustarExistenciaUseCase;
    private final UpdateExistenciaMinimaUseCase updateExistenciaMinimaUseCase;
    private final ElaborarRecetaUseCase elaborarRecetaUseCase;

    @GetMapping("/sucursal/{sucursalId}")
    public ResponseEntity<ApiResponseWrapper<List<ExistenciaDTO>>> listBySucursal(@PathVariable Long sucursalId) {
        return ResponseEntity.ok(ApiResponseWrapper.success(listExistenciasBySucursalQuery.execute(sucursalId)));
    }

    @GetMapping("/sucursal/{sucursalId}/movimientos")
    public ResponseEntity<ApiResponseWrapper<List<MovimientoInventarioDTO>>> listMovimientosBySucursal(
            @PathVariable Long sucursalId) {
        return ResponseEntity.ok(ApiResponseWrapper.success(
                listMovimientosInventarioBySucursalQuery.execute(sucursalId)));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponseWrapper<ExistenciaDTO>> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponseWrapper.success(getExistenciaByIdQuery.execute(id)));
    }

    @PostMapping
    public ResponseEntity<ApiResponseWrapper<ExistenciaDTO>> create(@Valid @RequestBody ExistenciaDTO dto) {
        ExistenciaDTO created = createExistenciaUseCase.execute(dto);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponseWrapper.success(created));
    }

    @PostMapping("/{id}/movimiento")
    public ResponseEntity<ApiResponseWrapper<ExistenciaDTO>> ajustar(
            @PathVariable Long id,
            @Valid @RequestBody AjustarExistenciaRequest request) {
        return ResponseEntity.ok(ApiResponseWrapper.success(ajustarExistenciaUseCase.execute(id, request)));
    }

    @PatchMapping("/{id}/minimo")
    public ResponseEntity<ApiResponseWrapper<ExistenciaDTO>> updateMinimo(
            @PathVariable Long id,
            @Valid @RequestBody UpdateExistenciaMinimaRequest request) {
        return ResponseEntity.ok(ApiResponseWrapper.success(updateExistenciaMinimaUseCase.execute(id, request)));
    }

    @PostMapping("/sucursal/{sucursalId}/elaborar-receta/{recetaId}")
    public ResponseEntity<ApiResponseWrapper<ExistenciaDTO>> elaborarReceta(
            @PathVariable Long sucursalId,
            @PathVariable Long recetaId,
            @Valid @RequestBody ElaborarRecetaRequest request) {
        return ResponseEntity.ok(ApiResponseWrapper.success(
                elaborarRecetaUseCase.execute(sucursalId, recetaId, request)));
    }
}
