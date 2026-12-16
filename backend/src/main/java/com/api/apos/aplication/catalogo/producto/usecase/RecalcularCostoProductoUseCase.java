package com.api.apos.aplication.catalogo.producto.usecase;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.api.apos.aplication.catalogo.producto.ProductoMapper;
import com.api.apos.aplication.catalogo.producto.dto.ProductoDTO;
import com.api.apos.domain.catalogo.ingrediente.Ingrediente;
import com.api.apos.domain.catalogo.ingrediente.IngredienteRepository;
import com.api.apos.domain.catalogo.producto.Producto;
import com.api.apos.domain.catalogo.producto.ProductoRepository;
import com.api.apos.domain.catalogo.producto.errors.ProductoErrors;
import com.api.apos.middleware.AppException;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class RecalcularCostoProductoUseCase {

    private final ProductoRepository productoRepository;
    private final IngredienteRepository ingredienteRepository;

    @Transactional
    public ProductoDTO execute(Long productoId) {
        Producto producto = productoRepository.findById(productoId)
                .orElseThrow(() -> new AppException(ProductoErrors.PRODUCTO_NOT_FOUND));

        List<Ingrediente> ingredientes = ingredienteRepository.findByProductoId(productoId);
        BigDecimal costo = BigDecimal.ZERO;
        for (Ingrediente ing : ingredientes) {
            if (ing.getMaterial() != null && ing.getMaterial().getPrecioUnitario() != null && ing.getCantidad() != null) {
                costo = costo.add(
                        ing.getMaterial().getPrecioUnitario().multiply(BigDecimal.valueOf(ing.getCantidad())));
            }
        }
        costo = costo.setScale(2, RoundingMode.HALF_UP);
        producto.setCostoProduccion(costo);

        BigDecimal precio = producto.getPrecio() != null ? producto.getPrecio() : BigDecimal.ZERO;
        BigDecimal ganancia = precio.subtract(costo);
        if (precio.compareTo(BigDecimal.ZERO) > 0) {
            producto.setMargenGanancia(
                    ganancia.multiply(BigDecimal.valueOf(100)).divide(precio, 2, RoundingMode.HALF_UP));
        } else {
            producto.setMargenGanancia(BigDecimal.ZERO);
        }
        if (costo.compareTo(BigDecimal.ZERO) > 0) {
            producto.setMarkup(
                    ganancia.multiply(BigDecimal.valueOf(100)).divide(costo, 2, RoundingMode.HALF_UP));
        } else {
            producto.setMarkup(BigDecimal.ZERO);
        }

        Producto saved = productoRepository.save(producto);
        return ProductoMapper.toDto(saved);
    }
}
