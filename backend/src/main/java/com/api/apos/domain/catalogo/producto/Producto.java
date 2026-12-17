package com.api.apos.domain.catalogo.producto;

import java.math.BigDecimal;
import java.util.List;

import com.api.apos.domain.catalogo.ingrediente.Ingrediente;
import com.api.apos.domain.identidad.empresa.Empresa;
import com.api.apos.domain.sistema.categoria.Categoria;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "productos")
@AllArgsConstructor
@NoArgsConstructor
@Builder
@Data
public class Producto {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String nombre;

    @Column(precision = 12, scale = 2)
    private BigDecimal precio;

    @Column(precision = 12, scale = 2)
    private BigDecimal costoProduccion;

    @Column(precision = 12, scale = 2)
    private BigDecimal margenGanancia;

    @Column(precision = 12, scale = 2)
    private BigDecimal markup;

    // Aportación a gastos fijos por unidad vendida (en porcentaje)
    @Column(precision = 12, scale = 2)
    private BigDecimal aportacionGastosFijos;

    @Builder.Default
    @Column(nullable = false)
    private Boolean disponible = Boolean.TRUE;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "empresa_id", nullable = false)
    private Empresa empresa;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "categoria_id")
    private Categoria categoria;

    @OneToMany(mappedBy = "producto")
    private List<Ingrediente> ingredientes;
}
