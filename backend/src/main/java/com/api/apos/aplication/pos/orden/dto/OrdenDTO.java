package com.api.apos.aplication.pos.orden.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

import com.api.apos.domain.pos.orden.enums.EstadoOrden;
import com.api.apos.domain.pos.orden.enums.TipoOrden;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class OrdenDTO {
    private Long id;
    private Long sucursalId;
    private Long mesaId;
    private String mesaNombre;
    private Long usuarioId;
    private Long ventaId;
    private TipoOrden tipo;
    private EstadoOrden estado;
    private BigDecimal subtotal;
    private BigDecimal descuento;
    private BigDecimal total;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private List<DetalleOrdenDTO> detalles;
}
