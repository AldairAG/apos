package com.api.apos.domain.financiero.corte_caja;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

import com.api.apos.domain.financiero.caja.Caja;
import com.api.apos.domain.financiero.gasto.Egreso;
import com.api.apos.domain.financiero.ingreso.Ingreso;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "cortes_caja")
@AllArgsConstructor
@NoArgsConstructor
@Builder
@Data
public class CorteCaja {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private BigDecimal saldoTotal;

    private BigDecimal gastosTotales;

    private BigDecimal ventasTotales;

    private BigDecimal egresosTotales;

    private BigDecimal ingresosTotales;

    private LocalDateTime fechaCierre;

    @ManyToOne
    @JoinColumn(name = "caja_id")
    private Caja caja;

    @OneToMany(mappedBy = "corteCaja", cascade = CascadeType.ALL)
    private List<Egreso> egresos;
     
    @OneToMany(mappedBy = "corteCaja", cascade = CascadeType.ALL)
    private List<Ingreso> ingresos; 

}
