package com.api.apos.aplication.inventario.existencia.usecase;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.api.apos.aplication.inventario.existencia.ExistenciaMapper;
import com.api.apos.aplication.inventario.existencia.dto.ElaborarRecetaRequest;
import com.api.apos.aplication.inventario.existencia.dto.ExistenciaDTO;
import com.api.apos.domain.catalogo.ingrediente.Ingrediente;
import com.api.apos.domain.catalogo.ingrediente.IngredienteRepository;
import com.api.apos.domain.catalogo.receta.Receta;
import com.api.apos.domain.catalogo.receta.RecetaRepository;
import com.api.apos.domain.catalogo.receta.errors.RecetaErrors;
import com.api.apos.domain.identidad.sucursal.Sucursal;
import com.api.apos.domain.identidad.sucursal.SucursalRepository;
import com.api.apos.domain.identidad.sucursal.errors.SucursalErrors;
import com.api.apos.domain.inventario.existencia.Existencia;
import com.api.apos.domain.inventario.existencia.ExistenciaRepository;
import com.api.apos.domain.inventario.existencia.errors.ExistenciaErrors;
import com.api.apos.domain.inventario.materiales.Material;
import com.api.apos.middleware.AppException;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class ElaborarRecetaUseCase {

    private final RecetaRepository recetaRepository;
    private final IngredienteRepository ingredienteRepository;
    private final ExistenciaRepository existenciaRepository;
    private final SucursalRepository sucursalRepository;

    @Transactional
    public ExistenciaDTO execute(Long sucursalId, Long recetaId, ElaborarRecetaRequest request) {
        double lotes = request.getCantidad() != null ? request.getCantidad() : 0.0;
        if (lotes <= 0) {
            throw new AppException(ExistenciaErrors.CANTIDAD_INVALIDA);
        }

        Sucursal sucursal = sucursalRepository.findById(sucursalId)
                .orElseThrow(() -> new AppException(SucursalErrors.SUCURSAL_NOT_FOUND));

        Receta receta = recetaRepository.findById(recetaId)
                .orElseThrow(() -> new AppException(RecetaErrors.RECETA_NOT_FOUND));

        Material materialProducido = receta.getMaterialProducido();
        if (materialProducido == null) {
            throw new AppException(RecetaErrors.MATERIAL_PRODUCIDO_REQUERIDO);
        }

        List<Ingrediente> ingredientes = ingredienteRepository.findByRecetaId(recetaId);
        for (Ingrediente ingrediente : ingredientes) {
            double requerido = (ingrediente.getCantidad() != null ? ingrediente.getCantidad() : 0.0) * lotes;
            Existencia existenciaIngrediente = existenciaRepository
                    .findBySucursalIdAndMaterialId(sucursalId, ingrediente.getMaterial().getId())
                    .orElseThrow(() -> new AppException(ExistenciaErrors.STOCK_INSUFICIENTE));

            double disponible = existenciaIngrediente.getCantidadDisponible() != null
                    ? existenciaIngrediente.getCantidadDisponible()
                    : 0.0;
            if (disponible < requerido) {
                throw new AppException(ExistenciaErrors.STOCK_INSUFICIENTE);
            }
            existenciaIngrediente.setCantidadDisponible(disponible - requerido);
            existenciaRepository.save(existenciaIngrediente);
        }

        Existencia existenciaProducida = existenciaRepository
                .findBySucursalIdAndMaterialId(sucursalId, materialProducido.getId())
                .orElseGet(() -> Existencia.builder()
                        .sucursal(sucursal)
                        .material(materialProducido)
                        .cantidadDisponible(0.0)
                        .existenciaMinima(0.0)
                        .build());

        double actualProducido = existenciaProducida.getCantidadDisponible() != null
                ? existenciaProducida.getCantidadDisponible()
                : 0.0;
        existenciaProducida.setCantidadDisponible(actualProducido + lotes);
        Existencia saved = existenciaRepository.save(existenciaProducida);
        return ExistenciaMapper.toDto(saved);
    }
}
