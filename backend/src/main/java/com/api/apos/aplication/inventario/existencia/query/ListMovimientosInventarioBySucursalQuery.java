package com.api.apos.aplication.inventario.existencia.query;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.api.apos.aplication.inventario.existencia.dto.MovimientoInventarioDTO;
import com.api.apos.domain.inventario.movimiento.MovimientoInventario;
import com.api.apos.domain.inventario.movimiento.MovimientoInventarioRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class ListMovimientosInventarioBySucursalQuery {

    private final MovimientoInventarioRepository movimientoInventarioRepository;

    @Transactional(readOnly = true)
    public List<MovimientoInventarioDTO> execute(Long sucursalId) {
        return movimientoInventarioRepository.findBySucursalIdOrderByFechaDesc(sucursalId)
                .stream()
                .map(this::toDto)
                .toList();
    }

    private MovimientoInventarioDTO toDto(MovimientoInventario mov) {
        return MovimientoInventarioDTO.builder()
                .id(mov.getId())
                .sucursalId(mov.getSucursal() != null ? mov.getSucursal().getId() : null)
                .materialId(mov.getMaterial() != null ? mov.getMaterial().getId() : null)
                .materialNombre(mov.getMaterial() != null ? mov.getMaterial().getNombre() : null)
                .unidadMedida(mov.getMaterial() != null ? mov.getMaterial().getUnidadMedida() : null)
                .tipoMovimiento(mov.getTipoMovimiento())
                .concepto(mov.getConcepto())
                .cantidad(mov.getCantidad())
                .stockAnterior(mov.getStockAnterior())
                .stockResultante(mov.getStockResultante())
                .nota(mov.getNota())
                .fecha(mov.getFecha())
                .build();
    }
}
