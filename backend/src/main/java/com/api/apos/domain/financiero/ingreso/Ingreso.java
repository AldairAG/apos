package com.api.apos.domain.financiero.ingreso;

import com.api.apos.domain.financiero.corte_caja.CorteCaja;
import com.api.apos.domain.financiero.movimiento.Movimiento;
import com.api.apos.domain.financiero.movimiento.enums.TipoIngreso;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;

@Entity
@Table(name = "ingresos")
@AllArgsConstructor
@Builder
@Data
public class Ingreso {
    
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private TipoIngreso tipoIngreso;

    private Long ventaId;

    @OneToOne
    @JoinColumn(name = "movimiento_id")
    private Movimiento movimiento;

    @ManyToOne
    @JoinColumn(name = "corte_caja_id")
    private CorteCaja corteCaja;
}
