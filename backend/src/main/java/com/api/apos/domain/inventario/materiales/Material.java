package com.api.apos.domain.inventario.materiales;

import java.util.List;

import com.api.apos.domain.catalogo.ingrediente.Ingrediente;
import com.api.apos.domain.inventario.existencia.Existencia;
import com.api.apos.domain.inventario.materiales.enums.TipoMaterial;
import com.api.apos.domain.inventario.materiales.enums.UnidadMedida;

import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;

@Entity
@Table(name = "materiales")
@AllArgsConstructor
@Builder
@Data
public class Material {
    
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String nombre;

    private String marca;

    private String proveedor;

    private Double cantidadPorUnidad;

    private Double precioPorUnidad;

    private Double precioUnitario;

    private String descripcion;

    @Enumerated(EnumType.STRING)
    private UnidadMedida unidadMedida;

    @Enumerated(EnumType.STRING)
    private TipoMaterial tipoMaterial;

    @OneToMany(mappedBy = "material")
    private List<Ingrediente> ingredientes;

    @ManyToOne
    @JoinColumn(name = "existencia_id")
    private List<Existencia> existencias;

}
