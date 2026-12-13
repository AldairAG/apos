package com.api.apos.domain.inventario.existencia;

import com.api.apos.domain.identidad.sucursal.Sucursal;
import com.api.apos.domain.inventario.materiales.Material;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;

/**
 * Tabla que representa la existencia de un material en una sucursal específica.
 * Contiene información sobre la cantidad disponible, el material asociado y la
 * sucursal correspondiente.
 * Existencia
 */
@Entity
@Table(name = "existencias")
@AllArgsConstructor
@Builder
@Data
public class Existencia {

    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Double cantidadDisponible;

    @OneToMany(mappedBy = "existencia")
    private Sucursal sucursal;

    @OneToMany(mappedBy = "existencia")
    private Material material;
}
