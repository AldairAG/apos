package com.api.apos.domain.inventario.materiales;

import java.math.BigDecimal;
import java.util.List;

import com.api.apos.domain.catalogo.ingrediente.Ingrediente;
import com.api.apos.domain.identidad.empresa.Empresa;
import com.api.apos.domain.inventario.existencia.Existencia;
import com.api.apos.domain.inventario.materiales.enums.TipoMaterial;
import com.api.apos.domain.inventario.materiales.enums.UnidadMedida;
import com.api.apos.domain.sistema.categoria.Categoria;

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
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "materiales")
@AllArgsConstructor
@NoArgsConstructor
@Builder
@Data
public class Material {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String nombre;

    private String marca;

    private String proveedor;

    private Double cantidadPorUnidad;

    @Column(precision = 12, scale = 4)
    private BigDecimal precioPorUnidad;

    @Column(precision = 12, scale = 4)
    private BigDecimal precioUnitario;

    private String descripcion;

    @Enumerated(EnumType.STRING)
    private UnidadMedida unidadMedida;

    @Enumerated(EnumType.STRING)
    private TipoMaterial tipoMaterial;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "empresa_id", nullable = false)
    private Empresa empresa;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "categoria_id")
    private Categoria categoria;

    @OneToMany(mappedBy = "material")
    private List<Ingrediente> ingredientes;

    @OneToMany(mappedBy = "material")
    private List<Existencia> existencias;
}
