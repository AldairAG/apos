package com.api.apos.aplication.pos.venta;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.api.apos.aplication.pos.venta.dto.VentaDTO;
import com.api.apos.aplication.pos.venta.query.GetVentaByIdQuery;
import com.api.apos.aplication.pos.venta.query.ListVentasByCorteCajaQuery;
import com.api.apos.aplication.pos.venta.query.ListVentasBySucursalQuery;
import com.api.apos.helpers.ApiResponseWrapper;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/ventas")
@RequiredArgsConstructor
public class VentaController {

    private final GetVentaByIdQuery getVentaByIdQuery;
    private final ListVentasBySucursalQuery listVentasBySucursalQuery;
    private final ListVentasByCorteCajaQuery listVentasByCorteCajaQuery;

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponseWrapper<VentaDTO>> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponseWrapper.success(getVentaByIdQuery.execute(id)));
    }

    @GetMapping("/sucursal/{sucursalId}")
    public ResponseEntity<ApiResponseWrapper<List<VentaDTO>>> listBySucursal(@PathVariable Long sucursalId) {
        return ResponseEntity.ok(ApiResponseWrapper.success(listVentasBySucursalQuery.execute(sucursalId)));
    }

    @GetMapping("/corte-caja/{corteCajaId}")
    public ResponseEntity<ApiResponseWrapper<List<VentaDTO>>> listByCorteCaja(@PathVariable Long corteCajaId) {
        return ResponseEntity.ok(ApiResponseWrapper.success(listVentasByCorteCajaQuery.execute(corteCajaId)));
    }
}
