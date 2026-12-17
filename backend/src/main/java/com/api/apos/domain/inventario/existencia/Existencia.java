package com.api.apos.domain.inventario.existencia;

import java.time.LocalDateTime;

import com.api.apos.domain.identidad.sucursal.Sucursal;
import com.api.apos.domain.inventario.existencia.enums.EstadoStock;
import com.api.apos.domain.inventario.materiales.Material;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Tabla que representa la existencia de un material en una sucursal específica.
 * Contiene información sobre la cantidad disponible, el material asociado y la
 * sucursal correspondiente.
 * Existencia
 */
@Entity
@Table(
    name = "existencias",
    uniqueConstraints = @UniqueConstraint(columnNames = {"sucursal_id", "material_id"})
)
@AllArgsConstructor
@NoArgsConstructor
@Builder
@Data
public class Existencia {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Builder.Default
    @Column(nullable = false)
    private Double cantidadDisponible = 0.0;

    @Builder.Default
    @Column(nullable = false)
    private Double existenciaMinima = 0.0;

    private LocalDateTime updatedAt;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "sucursal_id", nullable = false)
    private Sucursal sucursal;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "material_id", nullable = false)
    private Material material;

    @PrePersist
    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = LocalDateTime.now();
    }

    public EstadoStock calcularEstadoStock() {
        double disponible = cantidadDisponible != null ? cantidadDisponible : 0.0;
        double minimo = existenciaMinima != null ? existenciaMinima : 0.0;
        if (disponible <= 0.0) {
            return EstadoStock.SIN_STOCK;
        }
        if (disponible <= minimo) {
            return EstadoStock.STOCK_BAJO;
        }
        return EstadoStock.STOCK_COMPLETO;
    }
}
