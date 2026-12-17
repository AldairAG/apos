package com.api.apos.aplication.catalogo.producto.usecase;

import java.math.BigDecimal;
import java.util.HashSet;
import java.util.Set;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.api.apos.aplication.catalogo.ingrediente.IngredienteMapper;
import com.api.apos.aplication.catalogo.ingrediente.dto.IngredienteDTO;
import com.api.apos.aplication.catalogo.producto.ProductoMapper;
import com.api.apos.aplication.catalogo.producto.dto.ProductoDTO;
import com.api.apos.aplication.inventario.existencia.usecase.EnsureExistenciasForMaterialUseCase;
import com.api.apos.domain.catalogo.ingrediente.Ingrediente;
import com.api.apos.domain.catalogo.ingrediente.IngredienteRepository;
import com.api.apos.domain.catalogo.ingrediente.errors.IngredienteErrors;
import com.api.apos.domain.catalogo.producto.Producto;
import com.api.apos.domain.catalogo.producto.ProductoRepository;
import com.api.apos.domain.catalogo.producto.errors.ProductoErrors;
import com.api.apos.domain.identidad.empresa.Empresa;
import com.api.apos.domain.identidad.empresa.EmpresaRepository;
import com.api.apos.domain.identidad.empresa.errors.EmpresaErrors;
import com.api.apos.domain.inventario.materiales.Material;
import com.api.apos.domain.inventario.materiales.MaterialRepository;
import com.api.apos.domain.inventario.materiales.errors.MaterialErrors;
import com.api.apos.domain.sistema.categoria.Categoria;
import com.api.apos.domain.sistema.categoria.CategoriaRepository;
import com.api.apos.middleware.AppException;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class CreateProductoUseCase {

    private final ProductoRepository productoRepository;
    private final EmpresaRepository empresaRepository;
    private final CategoriaRepository categoriaRepository;
    private final ProductoMapper productoMapper;
    private final IngredienteRepository ingredienteRepository;
    private final MaterialRepository materialRepository;
    private final IngredienteMapper ingredienteMapper;
    private final RecalcularCostoProductoUseCase recalcularCostoProductoUseCase;
    private final EnsureExistenciasForMaterialUseCase ensureExistenciasForMaterialUseCase;

    @Transactional
    public ProductoDTO execute(ProductoDTO dto) {
        if (dto.getPrecio().compareTo(BigDecimal.ZERO) < 0) {
            throw new AppException(ProductoErrors.PRECIO_INVALIDO);
        }

        Empresa empresa = empresaRepository.findById(dto.getEmpresaId())
                .orElseThrow(() -> new AppException(EmpresaErrors.EMPRESA_NOT_FOUND));

        Categoria categoria = dto.getCategoriaId() != null
                ? categoriaRepository.findById(dto.getCategoriaId()).orElse(null)
                : null;

        Producto producto = productoMapper.toEntity(dto, empresa, categoria);
        Producto saved = productoRepository.save(producto);

        if (dto.getIngredientes() != null && !dto.getIngredientes().isEmpty()) {
            Set<Long> materialesProcesados = new HashSet<>();
            for (IngredienteDTO ingredienteDto : dto.getIngredientes()) {
                if (ingredienteDto.getCantidad() == null || ingredienteDto.getCantidad() <= 0) {
                    throw new AppException(IngredienteErrors.CANTIDAD_INVALIDA);
                }

                Material material = materialRepository.findById(ingredienteDto.getMaterialId())
                        .orElseThrow(() -> new AppException(MaterialErrors.MATERIAL_NOT_FOUND));

                Ingrediente ingrediente = ingredienteMapper.toEntity(ingredienteDto, material, saved, null);
                ingredienteRepository.save(ingrediente);

                if (materialesProcesados.add(material.getId())) {
                    ensureExistenciasForMaterialUseCase.execute(empresa.getId(), material);
                }
            }
            return recalcularCostoProductoUseCase.execute(saved.getId());
        }

        return ProductoMapper.toDto(saved);
    }
}
