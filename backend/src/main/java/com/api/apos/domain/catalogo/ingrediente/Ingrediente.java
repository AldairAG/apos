package com.api.apos.domain.catalogo.ingrediente;

import com.api.apos.domain.catalogo.producto.Producto;
import com.api.apos.domain.catalogo.receta.Receta;
import com.api.apos.domain.inventario.materiales.Material;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;


/**
 * Tabla intermedia que representa la relación entre Producto y Material, con la cantidad de Material necesaria para producir un Producto.
 * Ingrediente
 */
@Entity
@Table(name = "ingredientes")
@AllArgsConstructor
@NoArgsConstructor
@Builder
@Data
public class Ingrediente {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Double cantidad;

    @ManyToOne
    @JoinColumn(name = "producto_id")
    private Producto producto;

    @ManyToOne
    @JoinColumn(name = "material_id")
    private Material material;

    @ManyToOne
    @JoinColumn(name = "receta_id")
    private Receta receta;

}
