package com.api.apos.aplication.catalogo.producto.query;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.api.apos.aplication.catalogo.producto.ProductoMapper;
import com.api.apos.aplication.catalogo.producto.dto.ProductoDTO;
import com.api.apos.domain.catalogo.producto.ProductoRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class ListProductosByEmpresaQuery {

    private final ProductoRepository productoRepository;

    @Transactional(readOnly = true)
    public List<ProductoDTO> execute(Long empresaId) {
        return productoRepository.findByEmpresaId(empresaId).stream()
                .map(ProductoMapper::toDto)
                .toList();
    }
}
