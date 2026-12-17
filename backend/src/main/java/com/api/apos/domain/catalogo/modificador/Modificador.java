package com.api.apos.domain.catalogo.modificador;

import java.util.ArrayList;
import java.util.List;

import com.api.apos.domain.catalogo.modificador.opcion.Opcion;
import com.api.apos.domain.catalogo.producto.Producto;
import com.api.apos.domain.identidad.empresa.Empresa;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.JoinTable;
import jakarta.persistence.ManyToMany;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "modificadores")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Modificador {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "empresa_id", nullable = false)
    private Empresa empresa;

    @Column(nullable = false, length = 120)
    private String nombre;

    @Builder.Default
    @OneToMany(mappedBy = "modificador", fetch = FetchType.LAZY)
    private List<Opcion> opciones = new ArrayList<>();

    @Builder.Default
    @ManyToMany(fetch = FetchType.LAZY)
    @JoinTable(
        name = "producto_modificadores",
        joinColumns = @JoinColumn(name = "modificador_id"),
        inverseJoinColumns = @JoinColumn(name = "producto_id")
    )
    private List<Producto> productos = new ArrayList<>();
}
