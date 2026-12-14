package com.api.apos.domain.catalogo.receta;

import java.util.ArrayList;
import java.util.List;

import com.api.apos.domain.catalogo.ingrediente.Ingrediente;
import com.api.apos.domain.identidad.empresa.Empresa;

import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OrderColumn;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "recetas")
@AllArgsConstructor
@NoArgsConstructor
@Builder
@Data
public class Receta {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String nombre;

    private String descripcion;

    private Double tiempoPreparacion;

    private Double costoTotal;

    // Id material producido por la receta
    private Long idMaterial;

    @OneToMany(mappedBy = "receta")
    private List<Ingrediente> ingredientes;

    @ElementCollection
    @CollectionTable(name = "receta_procedimientos", joinColumns = @JoinColumn(name = "receta_id"))
    @Column(name = "procedimiento", nullable = false)
    @OrderColumn(name = "orden")
    @Builder.Default
    private List<String> procedimientos = new ArrayList<>();

    @ManyToOne
    @JoinColumn(name = "empresa_id")
    private Empresa empresa;
}
