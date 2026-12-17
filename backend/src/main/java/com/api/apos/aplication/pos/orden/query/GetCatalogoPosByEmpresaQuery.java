package com.api.apos.aplication.pos.orden.query;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.api.apos.aplication.pos.orden.dto.CatalogoPosCategoriaDTO;
import com.api.apos.aplication.pos.orden.dto.ProductoPosDTO;
import com.api.apos.domain.catalogo.modificador.Modificador;
import com.api.apos.domain.catalogo.modificador.ModificadorRepository;
import com.api.apos.domain.catalogo.modificador.opcion.Opcion;
import com.api.apos.domain.catalogo.modificador.opcion.OpcionRepository;
import com.api.apos.domain.catalogo.producto.Producto;
import com.api.apos.domain.catalogo.producto.ProductoRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class GetCatalogoPosByEmpresaQuery {

    private final ProductoRepository productoRepository;
    private final ModificadorRepository modificadorRepository;
    private final OpcionRepository opcionRepository;

    @Transactional(readOnly = true)
    public List<CatalogoPosCategoriaDTO> execute(Long empresaId) {
        List<Producto> productos = productoRepository.findByEmpresaId(empresaId);
        List<Modificador> modificadores = modificadorRepository.findByEmpresaId(empresaId);

        Map<Long, List<ProductoPosDTO.ModificadorPosDTO>> modsPorProducto = new HashMap<>();

        for (Modificador mod : modificadores) {
            List<Opcion> opciones = opcionRepository.findByModificadorId(mod.getId());
            List<ProductoPosDTO.OpcionPosDTO> opcionDtos = opciones.stream()
                    .map(op -> ProductoPosDTO.OpcionPosDTO.builder()
                            .id(op.getId())
                            .nombre(op.getNombre())
                            .precio(op.getPrecio() != null ? op.getPrecio() : BigDecimal.ZERO)
                            .maximo(op.getMaximo())
                            .build())
                    .toList();

            ProductoPosDTO.ModificadorPosDTO modDto = ProductoPosDTO.ModificadorPosDTO.builder()
                    .id(mod.getId())
                    .nombre(mod.getNombre())
                    .opciones(opcionDtos)
                    .build();

            if (mod.getProductos() != null) {
                for (Producto prod : mod.getProductos()) {
                    modsPorProducto.computeIfAbsent(prod.getId(), k -> new ArrayList<>()).add(modDto);
                }
            }
        }

        Map<String, List<ProductoPosDTO>> agrupados = new LinkedHashMap<>();
        Map<String, Long> categoriaIds = new HashMap<>();

        productos.stream()
                .filter(p -> Boolean.TRUE.equals(p.getDisponible()))
                .sorted(Comparator
                        .comparing(
                                (Producto p) -> p.getCategoria() != null && p.getCategoria().getNombre() != null
                                        ? p.getCategoria().getNombre()
                                        : "Sin categoría",
                                String.CASE_INSENSITIVE_ORDER
                        )
                        .thenComparing(Producto::getNombre, String.CASE_INSENSITIVE_ORDER))
                .forEach(producto -> {
                    String catNombre = producto.getCategoria() != null && producto.getCategoria().getNombre() != null
                            ? producto.getCategoria().getNombre()
                            : "Sin categoría";
                    Long catId = producto.getCategoria() != null ? producto.getCategoria().getId() : null;

                    categoriaIds.putIfAbsent(catNombre, catId);

                    ProductoPosDTO dto = ProductoPosDTO.builder()
                            .id(producto.getId())
                            .nombre(producto.getNombre())
                            .precio(producto.getPrecio() != null ? producto.getPrecio() : BigDecimal.ZERO)
                            .disponible(producto.getDisponible())
                            .categoriaId(catId)
                            .categoriaNombre(catNombre)
                            .modificadores(modsPorProducto.getOrDefault(producto.getId(), List.of()))
                            .build();

                    agrupados.computeIfAbsent(catNombre, k -> new ArrayList<>()).add(dto);
                });

        List<CatalogoPosCategoriaDTO> resultado = new ArrayList<>();
        for (Map.Entry<String, List<ProductoPosDTO>> entry : agrupados.entrySet()) {
            resultado.add(CatalogoPosCategoriaDTO.builder()
                    .categoriaId(categoriaIds.get(entry.getKey()))
                    .categoria(entry.getKey())
                    .productos(entry.getValue())
                    .build());
        }

        return resultado;
    }
}
