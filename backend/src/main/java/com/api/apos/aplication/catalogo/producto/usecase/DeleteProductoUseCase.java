package com.api.apos.aplication.catalogo.producto.usecase;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.api.apos.domain.catalogo.producto.Producto;
import com.api.apos.domain.catalogo.producto.ProductoRepository;
import com.api.apos.domain.catalogo.producto.errors.ProductoErrors;
import com.api.apos.middleware.AppException;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class DeleteProductoUseCase {

    private final ProductoRepository productoRepository;

    @Transactional
    public void execute(Long id) {
        Producto producto = productoRepository.findById(id)
                .orElseThrow(() -> new AppException(ProductoErrors.PRODUCTO_NOT_FOUND));
        productoRepository.delete(producto);
    }
}
