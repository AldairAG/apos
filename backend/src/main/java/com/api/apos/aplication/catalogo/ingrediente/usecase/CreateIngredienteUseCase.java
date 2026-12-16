package com.api.apos.aplication.catalogo.ingrediente.usecase;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.api.apos.aplication.catalogo.ingrediente.IngredienteMapper;
import com.api.apos.aplication.catalogo.ingrediente.dto.IngredienteDTO;
import com.api.apos.aplication.catalogo.producto.usecase.RecalcularCostoProductoUseCase;
import com.api.apos.aplication.catalogo.receta.usecase.RecalcularCostoRecetaUseCase;
import com.api.apos.domain.catalogo.ingrediente.Ingrediente;
import com.api.apos.domain.catalogo.ingrediente.IngredienteRepository;
import com.api.apos.domain.catalogo.ingrediente.errors.IngredienteErrors;
import com.api.apos.domain.catalogo.producto.Producto;
import com.api.apos.domain.catalogo.producto.ProductoRepository;
import com.api.apos.domain.catalogo.producto.errors.ProductoErrors;
import com.api.apos.domain.catalogo.receta.Receta;
import com.api.apos.domain.catalogo.receta.RecetaRepository;
import com.api.apos.domain.catalogo.receta.errors.RecetaErrors;
import com.api.apos.domain.inventario.materiales.Material;
import com.api.apos.domain.inventario.materiales.MaterialRepository;
import com.api.apos.domain.inventario.materiales.errors.MaterialErrors;
import com.api.apos.middleware.AppException;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class CreateIngredienteUseCase {

    private final IngredienteRepository ingredienteRepository;
    private final MaterialRepository materialRepository;
    private final ProductoRepository productoRepository;
    private final RecetaRepository recetaRepository;
    private final IngredienteMapper ingredienteMapper;
    private final RecalcularCostoProductoUseCase recalcularCostoProductoUseCase;
    private final RecalcularCostoRecetaUseCase recalcularCostoRecetaUseCase;

    @Transactional
    public IngredienteDTO execute(IngredienteDTO dto) {
        if (dto.getCantidad() == null || dto.getCantidad() <= 0) {
            throw new AppException(IngredienteErrors.CANTIDAD_INVALIDA);
        }

        boolean hasProducto = dto.getProductoId() != null;
        boolean hasReceta = dto.getRecetaId() != null;
        if (hasProducto == hasReceta) {
            throw new AppException(IngredienteErrors.DESTINO_INVALIDO_XOR);
        }

        Material material = materialRepository.findById(dto.getMaterialId())
                .orElseThrow(() -> new AppException(MaterialErrors.MATERIAL_NOT_FOUND));

        Producto producto = hasProducto
                ? productoRepository.findById(dto.getProductoId())
                        .orElseThrow(() -> new AppException(ProductoErrors.PRODUCTO_NOT_FOUND))
                : null;

        Receta receta = hasReceta
                ? recetaRepository.findById(dto.getRecetaId())
                        .orElseThrow(() -> new AppException(RecetaErrors.RECETA_NOT_FOUND))
                : null;

        Ingrediente ingrediente = ingredienteMapper.toEntity(dto, material, producto, receta);
        Ingrediente saved = ingredienteRepository.save(ingrediente);

        if (producto != null) {
            recalcularCostoProductoUseCase.execute(producto.getId());
        } else if (receta != null) {
            recalcularCostoRecetaUseCase.execute(receta.getId());
        }

        return IngredienteMapper.toDto(saved);
    }
}
