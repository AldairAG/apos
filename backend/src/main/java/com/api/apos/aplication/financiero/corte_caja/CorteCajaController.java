package com.api.apos.aplication.financiero.corte_caja;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.api.apos.aplication.financiero.corte_caja.dto.CorteCajaDTO;
import com.api.apos.aplication.financiero.corte_caja.query.GetCorteActualByCajaQuery;
import com.api.apos.aplication.financiero.corte_caja.query.GetCorteCajaByIdQuery;
import com.api.apos.aplication.financiero.corte_caja.query.ListCortesByCajaQuery;
import com.api.apos.helpers.ApiResponseWrapper;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/cortes-caja")
@RequiredArgsConstructor
public class CorteCajaController {

    private final ListCortesByCajaQuery listCortesByCajaQuery;
    private final GetCorteCajaByIdQuery getCorteCajaByIdQuery;
    private final GetCorteActualByCajaQuery getCorteActualByCajaQuery;

    @GetMapping("/caja/{cajaId}")
    public ResponseEntity<ApiResponseWrapper<List<CorteCajaDTO>>> listByCaja(@PathVariable Long cajaId) {
        return ResponseEntity.ok(ApiResponseWrapper.success(listCortesByCajaQuery.execute(cajaId)));
    }

    @GetMapping("/caja/{cajaId}/actual")
    public ResponseEntity<ApiResponseWrapper<CorteCajaDTO>> getActualByCaja(@PathVariable Long cajaId) {
        return ResponseEntity.ok(ApiResponseWrapper.success(getCorteActualByCajaQuery.execute(cajaId)));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponseWrapper<CorteCajaDTO>> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponseWrapper.success(getCorteCajaByIdQuery.execute(id)));
    }
}
