package com.api.apos.aplication.catalogo.modificador.usecase;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.api.apos.aplication.catalogo.modificador.ModificadorMapper;
import com.api.apos.aplication.catalogo.modificador.dto.ModificadorDTO;
import com.api.apos.domain.catalogo.modificador.Modificador;
import com.api.apos.domain.catalogo.modificador.ModificadorRepository;
import com.api.apos.domain.catalogo.modificador.errors.ModificadorErrors;
import com.api.apos.domain.catalogo.producto.Producto;
import com.api.apos.domain.catalogo.producto.ProductoRepository;
import com.api.apos.domain.catalogo.producto.errors.ProductoErrors;
import com.api.apos.middleware.AppException;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class AsignarModificadorProductoUseCase {

    private final ModificadorRepository modificadorRepository;
    private final ProductoRepository productoRepository;

    @Transactional
    public ModificadorDTO execute(Long modificadorId, Long productoId) {
        Modificador modificador = modificadorRepository.findById(modificadorId)
                .orElseThrow(() -> new AppException(ModificadorErrors.MODIFICADOR_NOT_FOUND));

        Producto producto = productoRepository.findById(productoId)
                .orElseThrow(() -> new AppException(ProductoErrors.PRODUCTO_NOT_FOUND));

        boolean yaAsignado = modificador.getProductos().stream()
                .anyMatch(p -> p.getId().equals(productoId));
        if (!yaAsignado) {
            modificador.getProductos().add(producto);
        }

        Modificador saved = modificadorRepository.save(modificador);
        return ModificadorMapper.toDto(saved);
    }
}
