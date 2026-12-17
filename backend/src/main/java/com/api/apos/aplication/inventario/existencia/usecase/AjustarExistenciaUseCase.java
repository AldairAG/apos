package com.api.apos.aplication.inventario.existencia.usecase;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.api.apos.aplication.inventario.existencia.ExistenciaMapper;
import com.api.apos.aplication.inventario.existencia.dto.AjustarExistenciaRequest;
import com.api.apos.aplication.inventario.existencia.dto.ExistenciaDTO;
import com.api.apos.domain.inventario.existencia.Existencia;
import com.api.apos.domain.inventario.existencia.ExistenciaRepository;
import com.api.apos.domain.inventario.existencia.enums.ConceptoMovimientoInventario;
import com.api.apos.domain.inventario.existencia.enums.TipoMovimientoInventario;
import com.api.apos.domain.inventario.existencia.errors.ExistenciaErrors;
import com.api.apos.domain.inventario.movimiento.MovimientoInventario;
import com.api.apos.domain.inventario.movimiento.MovimientoInventarioRepository;
import com.api.apos.middleware.AppException;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class AjustarExistenciaUseCase {

    private final ExistenciaRepository existenciaRepository;
    private final MovimientoInventarioRepository movimientoInventarioRepository;

    @Transactional
    public ExistenciaDTO execute(Long id, AjustarExistenciaRequest request) {
        if (request.getCantidad() == null || request.getCantidad() <= 0) {
            throw new AppException(ExistenciaErrors.CANTIDAD_INVALIDA);
        }

        Existencia existencia = existenciaRepository.findById(id)
                .orElseThrow(() -> new AppException(ExistenciaErrors.EXISTENCIA_NOT_FOUND));

        double actual = existencia.getCantidadDisponible() != null ? existencia.getCantidadDisponible() : 0.0;
        double resultante;

        if (request.getTipoMovimiento() == TipoMovimientoInventario.ENTRADA) {
            resultante = actual + request.getCantidad();
        } else {
            if (actual < request.getCantidad()) {
                throw new AppException(ExistenciaErrors.STOCK_INSUFICIENTE);
            }
            resultante = actual - request.getCantidad();
        }

        existencia.setCantidadDisponible(resultante);
        Existencia saved = existenciaRepository.save(existencia);

        ConceptoMovimientoInventario concepto = request.getConcepto() != null
                ? request.getConcepto()
                : ConceptoMovimientoInventario.AJUSTE;

        String nota = request.getNota() != null && !request.getNota().isBlank()
                ? request.getNota().trim()
                : null;

        movimientoInventarioRepository.save(MovimientoInventario.builder()
                .sucursal(saved.getSucursal())
                .material(saved.getMaterial())
                .tipoMovimiento(request.getTipoMovimiento())
                .concepto(concepto)
                .cantidad(request.getCantidad())
                .stockAnterior(actual)
                .stockResultante(resultante)
                .nota(nota)
                .build());

        return ExistenciaMapper.toDto(saved);
    }
}
