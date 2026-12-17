package com.api.apos.domain.inventario.movimiento;

import java.time.LocalDateTime;

import com.api.apos.domain.identidad.sucursal.Sucursal;
import com.api.apos.domain.inventario.existencia.enums.ConceptoMovimientoInventario;
import com.api.apos.domain.inventario.existencia.enums.TipoMovimientoInventario;
import com.api.apos.domain.inventario.materiales.Material;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "movimientos_inventario")
@AllArgsConstructor
@NoArgsConstructor
@Builder
@Data
public class MovimientoInventario {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "sucursal_id", nullable = false)
    private Sucursal sucursal;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "material_id", nullable = false)
    private Material material;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private TipoMovimientoInventario tipoMovimiento;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private ConceptoMovimientoInventario concepto;

    @Column(nullable = false)
    private Double cantidad;

    @Column(nullable = false)
    private Double stockAnterior;

    @Column(nullable = false)
    private Double stockResultante;

    @Column(length = 500)
    private String nota;

    @Column(nullable = false)
    private LocalDateTime fecha;

    @PrePersist
    protected void onCreate() {
        if (this.fecha == null) {
            this.fecha = LocalDateTime.now();
        }
    }
}
