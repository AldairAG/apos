package com.api.apos.aplication.catalogo.producto.usecase;

import java.math.BigDecimal;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.api.apos.aplication.catalogo.producto.ProductoMapper;
import com.api.apos.aplication.catalogo.producto.dto.ProductoDTO;
import com.api.apos.domain.catalogo.producto.Producto;
import com.api.apos.domain.catalogo.producto.ProductoRepository;
import com.api.apos.domain.catalogo.producto.errors.ProductoErrors;
import com.api.apos.domain.sistema.categoria.Categoria;
import com.api.apos.domain.sistema.categoria.CategoriaRepository;
import com.api.apos.middleware.AppException;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class UpdateProductoUseCase {

    private final ProductoRepository productoRepository;
    private final CategoriaRepository categoriaRepository;
    private final ProductoMapper productoMapper;

    @Transactional
    public ProductoDTO execute(Long id, ProductoDTO dto) {
        if (dto.getPrecio().compareTo(BigDecimal.ZERO) < 0) {
            throw new AppException(ProductoErrors.PRECIO_INVALIDO);
        }

        Producto producto = productoRepository.findById(id)
                .orElseThrow(() -> new AppException(ProductoErrors.PRODUCTO_NOT_FOUND));

        Categoria categoria = dto.getCategoriaId() != null
                ? categoriaRepository.findById(dto.getCategoriaId()).orElse(null)
                : null;

        productoMapper.updateEntity(producto, dto, categoria);
        Producto saved = productoRepository.save(producto);
        return ProductoMapper.toDto(saved);
    }
}
