package com.api.apos.aplication.catalogo.producto.query;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.api.apos.aplication.catalogo.producto.ProductoMapper;
import com.api.apos.aplication.catalogo.producto.dto.ProductoDTO;
import com.api.apos.domain.catalogo.producto.Producto;
import com.api.apos.domain.catalogo.producto.ProductoRepository;
import com.api.apos.domain.catalogo.producto.errors.ProductoErrors;
import com.api.apos.middleware.AppException;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class GetProductoByIdQuery {

    private final ProductoRepository productoRepository;

    @Transactional(readOnly = true)
    public ProductoDTO execute(Long id) {
        Producto producto = productoRepository.findById(id)
                .orElseThrow(() -> new AppException(ProductoErrors.PRODUCTO_NOT_FOUND));
        return ProductoMapper.toDto(producto);
    }
}
