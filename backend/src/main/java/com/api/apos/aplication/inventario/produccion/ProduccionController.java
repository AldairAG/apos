package com.api.apos.aplication.inventario.produccion;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.api.apos.aplication.inventario.produccion.dto.EjecutarProduccionRequest;
import com.api.apos.aplication.inventario.produccion.dto.RecetaProducibleDTO;
import com.api.apos.aplication.inventario.produccion.dto.RegistroProduccionDTO;
import com.api.apos.aplication.inventario.produccion.query.ListProduccionesBySucursalQuery;
import com.api.apos.aplication.inventario.produccion.query.ListRecetasProduciblesBySucursalQuery;
import com.api.apos.aplication.inventario.produccion.usecase.EjecutarProduccionUseCase;
import com.api.apos.helpers.ApiResponseWrapper;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/produccion")
@RequiredArgsConstructor
public class ProduccionController {

    private final ListRecetasProduciblesBySucursalQuery listRecetasProduciblesBySucursalQuery;
    private final ListProduccionesBySucursalQuery listProduccionesBySucursalQuery;
    private final EjecutarProduccionUseCase ejecutarProduccionUseCase;

    @GetMapping("/sucursal/{sucursalId}/recetas")
    public ResponseEntity<ApiResponseWrapper<List<RecetaProducibleDTO>>> listRecetasProducibles(
            @PathVariable Long sucursalId) {
        return ResponseEntity.ok(ApiResponseWrapper.success(
                listRecetasProduciblesBySucursalQuery.execute(sucursalId)));
    }

    @GetMapping("/sucursal/{sucursalId}/historial")
    public ResponseEntity<ApiResponseWrapper<List<RegistroProduccionDTO>>> listHistorial(
            @PathVariable Long sucursalId) {
        return ResponseEntity.ok(ApiResponseWrapper.success(
                listProduccionesBySucursalQuery.execute(sucursalId)));
    }

    @PostMapping("/sucursal/{sucursalId}/receta/{recetaId}")
    public ResponseEntity<ApiResponseWrapper<RegistroProduccionDTO>> ejecutarProduccion(
            @PathVariable Long sucursalId,
            @PathVariable Long recetaId,
            @Valid @RequestBody EjecutarProduccionRequest request) {
        RegistroProduccionDTO created = ejecutarProduccionUseCase.execute(sucursalId, recetaId, request);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponseWrapper.success(created));
    }
}
