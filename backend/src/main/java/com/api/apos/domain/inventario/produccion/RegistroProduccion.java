package com.api.apos.domain.inventario.produccion;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import com.api.apos.domain.catalogo.receta.Receta;
import com.api.apos.domain.identidad.sucursal.Sucursal;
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
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "registros_produccion")
@AllArgsConstructor
@NoArgsConstructor
@Builder
@Data
public class RegistroProduccion {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "sucursal_id", nullable = false)
    private Sucursal sucursal;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "receta_id", nullable = false)
    private Receta receta;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "material_producido_id", nullable = false)
    private Material materialProducido;

    @Column(nullable = false)
    private Double cantidadLotes;

    @Column(precision = 12, scale = 2)
    private BigDecimal costoEstimado;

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
