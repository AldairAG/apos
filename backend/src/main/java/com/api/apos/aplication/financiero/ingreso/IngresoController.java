package com.api.apos.aplication.financiero.ingreso;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.api.apos.aplication.financiero.ingreso.dto.IngresoDTO;
import com.api.apos.aplication.financiero.ingreso.dto.RegistrarIngresoRequest;
import com.api.apos.aplication.financiero.ingreso.query.GetIngresoByIdQuery;
import com.api.apos.aplication.financiero.ingreso.query.ListIngresosByCorteQuery;
import com.api.apos.aplication.financiero.ingreso.query.ListIngresosByCuentaQuery;
import com.api.apos.aplication.financiero.ingreso.usecase.RegistrarIngresoUseCase;
import com.api.apos.helpers.ApiResponseWrapper;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/ingresos")
@RequiredArgsConstructor
public class IngresoController {

    private final ListIngresosByCorteQuery listIngresosByCorteQuery;
    private final ListIngresosByCuentaQuery listIngresosByCuentaQuery;
    private final GetIngresoByIdQuery getIngresoByIdQuery;
    private final RegistrarIngresoUseCase registrarIngresoUseCase;

    @GetMapping("/corte/{corteCajaId}")
    public ResponseEntity<ApiResponseWrapper<List<IngresoDTO>>> listByCorte(@PathVariable Long corteCajaId) {
        return ResponseEntity.ok(ApiResponseWrapper.success(listIngresosByCorteQuery.execute(corteCajaId)));
    }

    @GetMapping("/cuenta/{cuentaId}")
    public ResponseEntity<ApiResponseWrapper<List<IngresoDTO>>> listByCuenta(@PathVariable Long cuentaId) {
        return ResponseEntity.ok(ApiResponseWrapper.success(listIngresosByCuentaQuery.execute(cuentaId)));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponseWrapper<IngresoDTO>> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponseWrapper.success(getIngresoByIdQuery.execute(id)));
    }

    @PostMapping
    public ResponseEntity<ApiResponseWrapper<IngresoDTO>> registrar(
            @Valid @RequestBody RegistrarIngresoRequest request) {
        IngresoDTO created = registrarIngresoUseCase.execute(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponseWrapper.success(created));
    }
}
