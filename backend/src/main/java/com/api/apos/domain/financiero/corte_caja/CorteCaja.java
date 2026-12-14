package com.api.apos.domain.financiero.corte_caja;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

import com.api.apos.domain.financiero.gasto.Egreso;
import com.api.apos.domain.financiero.ingreso.Ingreso;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;

@Entity
@Table(name = "cajas")
@AllArgsConstructor
@Builder
@Data
public class CorteCaja {

    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private BigDecimal saldoTotal;

    private BigDecimal gastosTotales;

    private BigDecimal ventasTotales;

    private BigDecimal egresosTotales;

    private BigDecimal ingresosTotales;

    private LocalDateTime fechaCierre;

    @OneToMany(cascade = CascadeType.ALL)
    private List<Egreso> egresos;
     
    @OneToMany(cascade = CascadeType.ALL)
    private List<Ingreso> ingresos; 

}
