package com.api.apos.domain.inventario.existencia;

import com.api.apos.domain.identidad.sucursal.Sucursal;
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
 * Tabla que representa la existencia de un material en una sucursal específica.
 * Contiene información sobre la cantidad disponible, el material asociado y la
 * sucursal correspondiente.
 * Existencia
 */
@Entity
@Table(name = "existencias")
@AllArgsConstructor
@NoArgsConstructor
@Builder
@Data
public class Existencia {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Double cantidadDisponible;

    @ManyToOne
    @JoinColumn(name = "sucursal_id")
    private Sucursal sucursal;

    @ManyToOne
    @JoinColumn(name = "material_id")
    private Material material;
}
