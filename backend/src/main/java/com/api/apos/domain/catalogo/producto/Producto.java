package com.api.apos.domain.catalogo.producto;

import java.math.BigDecimal;
import java.util.List;

import com.api.apos.domain.catalogo.ingrediente.Ingrediente;

import jakarta.persistence.Entity;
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
@Table(name = "productos")
@AllArgsConstructor
@NoArgsConstructor
@Builder
@Data
public class Producto {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String nombre;

    private BigDecimal precio;

    private BigDecimal costoProduccion;

    private BigDecimal margenGanancia;

    private BigDecimal markup;

    // Aportación a gastos fijos por unidad vendida (en porcentaje)
    private BigDecimal aportacionGastosFijos;

    @OneToMany(mappedBy = "producto")
    private List<Ingrediente> ingredientes;

     
}
