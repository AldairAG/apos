package com.api.apos.aplication.financiero.gasto;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.api.apos.aplication.financiero.gasto.dto.EgresoDTO;
import com.api.apos.aplication.financiero.gasto.dto.RegistrarEgresoRequest;
import com.api.apos.aplication.financiero.gasto.query.GetEgresoByIdQuery;
import com.api.apos.aplication.financiero.gasto.query.ListEgresosByCorteQuery;
import com.api.apos.aplication.financiero.gasto.query.ListEgresosByCuentaQuery;
import com.api.apos.aplication.financiero.gasto.usecase.RegistrarEgresoUseCase;
import com.api.apos.helpers.ApiResponseWrapper;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/egresos")
@RequiredArgsConstructor
public class EgresoController {

    private final ListEgresosByCorteQuery listEgresosByCorteQuery;
    private final ListEgresosByCuentaQuery listEgresosByCuentaQuery;
    private final GetEgresoByIdQuery getEgresoByIdQuery;
    private final RegistrarEgresoUseCase registrarEgresoUseCase;

    @GetMapping("/corte/{corteCajaId}")
    public ResponseEntity<ApiResponseWrapper<List<EgresoDTO>>> listByCorte(@PathVariable Long corteCajaId) {
        return ResponseEntity.ok(ApiResponseWrapper.success(listEgresosByCorteQuery.execute(corteCajaId)));
    }

    @GetMapping("/cuenta/{cuentaId}")
    public ResponseEntity<ApiResponseWrapper<List<EgresoDTO>>> listByCuenta(@PathVariable Long cuentaId) {
        return ResponseEntity.ok(ApiResponseWrapper.success(listEgresosByCuentaQuery.execute(cuentaId)));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponseWrapper<EgresoDTO>> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponseWrapper.success(getEgresoByIdQuery.execute(id)));
    }

    @PostMapping
    public ResponseEntity<ApiResponseWrapper<EgresoDTO>> registrar(
            @Valid @RequestBody RegistrarEgresoRequest request) {
        EgresoDTO created = registrarEgresoUseCase.execute(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponseWrapper.success(created));
    }
}
