package com.api.apos.domain.identidad.empresa;

import java.util.List;

import com.api.apos.domain.catalogo.receta.Receta;
import com.api.apos.domain.financiero.cuenta.Cuenta;
import com.api.apos.domain.identidad.sucursal.Sucursal;
import com.api.apos.domain.sistema.categoria.Categoria;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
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
@Table(name = "empresas")
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Data
public class Empresa {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String nombre;

    @Column(unique = true, nullable = false, updatable = false, length = 12)
    private String codigo;


    @OneToMany(mappedBy = "empresa", cascade = CascadeType.ALL)
    private List<Sucursal> sucursales;

    @OneToMany(mappedBy = "empresa", cascade = CascadeType.ALL)
    private List<Categoria> categorias;

    @OneToMany(mappedBy = "empresa", cascade = CascadeType.ALL)
    private List<Receta> recetas;

    @OneToMany(mappedBy = "empresa", cascade = CascadeType.ALL)
    private List<Cuenta> cuentas;

}
