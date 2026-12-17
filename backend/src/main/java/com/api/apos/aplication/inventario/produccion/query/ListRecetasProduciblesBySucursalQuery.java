package com.api.apos.aplication.inventario.produccion.query;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.api.apos.aplication.inventario.produccion.dto.IngredienteDisponibilidadDTO;
import com.api.apos.aplication.inventario.produccion.dto.RecetaProducibleDTO;
import com.api.apos.domain.catalogo.ingrediente.Ingrediente;
import com.api.apos.domain.catalogo.ingrediente.IngredienteRepository;
import com.api.apos.domain.catalogo.receta.Receta;
import com.api.apos.domain.catalogo.receta.RecetaRepository;
import com.api.apos.domain.identidad.sucursal.Sucursal;
import com.api.apos.domain.identidad.sucursal.SucursalRepository;
import com.api.apos.domain.identidad.sucursal.errors.SucursalErrors;
import com.api.apos.domain.inventario.existencia.Existencia;
import com.api.apos.domain.inventario.existencia.ExistenciaRepository;
import com.api.apos.domain.inventario.materiales.Material;
import com.api.apos.middleware.AppException;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class ListRecetasProduciblesBySucursalQuery {

    private final SucursalRepository sucursalRepository;
    private final RecetaRepository recetaRepository;
    private final IngredienteRepository ingredienteRepository;
    private final ExistenciaRepository existenciaRepository;

    @Transactional(readOnly = true)
    public List<RecetaProducibleDTO> execute(Long sucursalId) {
        Sucursal sucursal = sucursalRepository.findById(sucursalId)
                .orElseThrow(() -> new AppException(SucursalErrors.SUCURSAL_NOT_FOUND));

        Long empresaId = sucursal.getEmpresa().getId();
        Map<Long, Existencia> existenciasPorMaterial = existenciaRepository.findBySucursalId(sucursalId)
                .stream()
                .collect(Collectors.toMap(
                        ex -> ex.getMaterial().getId(),
                        Function.identity(),
                        (a, b) -> a));

        List<Receta> recetas = recetaRepository.findByEmpresaId(empresaId);
        List<RecetaProducibleDTO> resultado = new ArrayList<>();

        for (Receta receta : recetas) {
            Material materialProducido = receta.getMaterialProducido();
            if (materialProducido == null) {
                continue;
            }

            List<Ingrediente> ingredientes = ingredienteRepository.findByRecetaId(receta.getId());
            List<IngredienteDisponibilidadDTO> disponibilidad = new ArrayList<>();
            double maxElaborable = ingredientes.isEmpty() ? 0.0 : Double.POSITIVE_INFINITY;

            for (Ingrediente ingrediente : ingredientes) {
                Material mat = ingrediente.getMaterial();
                double requerido = ingrediente.getCantidad() != null ? ingrediente.getCantidad() : 0.0;
                Existencia ex = existenciasPorMaterial.get(mat.getId());
                double disponible = ex != null && ex.getCantidadDisponible() != null
                        ? ex.getCantidadDisponible()
                        : 0.0;

                if (requerido <= 0.0) {
                    maxElaborable = 0.0;
                } else {
                    maxElaborable = Math.min(maxElaborable, disponible / requerido);
                }

                disponibilidad.add(IngredienteDisponibilidadDTO.builder()
                        .materialId(mat.getId())
                        .materialNombre(mat.getNombre())
                        .unidadMedida(mat.getUnidadMedida())
                        .cantidadRequerida(requerido)
                        .stockDisponible(disponible)
                        .suficiente(requerido > 0.0 && disponible >= requerido)
                        .build());
            }

            if (!Double.isFinite(maxElaborable) || maxElaborable < 0.0) {
                maxElaborable = 0.0;
            }
            maxElaborable = Math.floor(maxElaborable * 100.0) / 100.0;

            Existencia exProducido = existenciasPorMaterial.get(materialProducido.getId());
            double stockActualProducido = exProducido != null && exProducido.getCantidadDisponible() != null
                    ? exProducido.getCantidadDisponible()
                    : 0.0;

            resultado.add(RecetaProducibleDTO.builder()
                    .recetaId(receta.getId())
                    .recetaNombre(receta.getNombre())
                    .descripcion(receta.getDescripcion())
                    .tiempoPreparacion(receta.getTiempoPreparacion())
                    .costoTotal(receta.getCostoTotal())
                    .materialProducidoId(materialProducido.getId())
                    .materialProducidoNombre(materialProducido.getNombre())
                    .unidadMedida(materialProducido.getUnidadMedida())
                    .stockActualProducido(stockActualProducido)
                    .maximoElaborable(maxElaborable)
                    .ingredientes(disponibilidad)
                    .build());
        }

        resultado.sort(Comparator.comparing(RecetaProducibleDTO::getRecetaNombre, String.CASE_INSENSITIVE_ORDER));
        return resultado;
    }
}
