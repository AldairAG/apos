package com.api.apos.aplication.catalogo.producto.usecase;

import java.math.BigDecimal;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.api.apos.aplication.catalogo.producto.ProductoMapper;
import com.api.apos.aplication.catalogo.producto.dto.ProductoDTO;
import com.api.apos.domain.catalogo.producto.Producto;
import com.api.apos.domain.catalogo.producto.ProductoRepository;
import com.api.apos.domain.catalogo.producto.errors.ProductoErrors;
import com.api.apos.domain.identidad.empresa.Empresa;
import com.api.apos.domain.identidad.empresa.EmpresaRepository;
import com.api.apos.domain.identidad.empresa.errors.EmpresaErrors;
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
        return ProductoMapper.toDto(saved);
    }
}
