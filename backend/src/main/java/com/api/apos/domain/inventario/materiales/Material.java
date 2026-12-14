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
import jakarta.persistence.Id;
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

    @OneToMany(mappedBy = "material")
    private List<Existencia> existencias;

}
