package com.api.apos.domain.identidad.sucursal;

import java.util.List;

import com.api.apos.domain.financiero.caja.Caja;
import com.api.apos.domain.identidad.empresa.Empresa;
import com.api.apos.domain.inventario.existencia.Existencia;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Entity;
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
@Table(name = "sucursales")
@AllArgsConstructor
@Builder
@Data
public class Sucursal {

    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String nombre;

    @ManyToOne(cascade = CascadeType.ALL)
    @JoinColumn(name = "empresa_id") 
    private Empresa empresa;

    @ManyToOne(cascade = CascadeType.ALL)
    @JoinColumn(name = "existencia_id")
    private List<Existencia> existencias;

    @OneToMany(mappedBy = "sucursal", cascade = CascadeType.ALL)
    private List<Caja> cajas;
}
