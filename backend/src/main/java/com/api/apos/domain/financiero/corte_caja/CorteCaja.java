package com.api.apos.domain.financiero.corte_caja;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

import com.api.apos.domain.financiero.caja.Caja;
import com.api.apos.domain.financiero.corte_caja.errors.CorteCajaErrors;
import com.api.apos.domain.financiero.gasto.Egreso;
import com.api.apos.domain.financiero.ingreso.Ingreso;
import com.api.apos.domain.financiero.movimiento.enums.TipoEgreso;
import com.api.apos.domain.financiero.movimiento.enums.TipoIngreso;
import com.api.apos.middleware.AppException;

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

    @Builder.Default
    private BigDecimal saldoInicial = BigDecimal.ZERO;

    @Builder.Default
    private BigDecimal saldoTotal = BigDecimal.ZERO;

    private BigDecimal efectivoContado;

    private BigDecimal diferencia;

    @Builder.Default
    private BigDecimal gastosTotales = BigDecimal.ZERO;

    @Builder.Default
    private BigDecimal ventasTotales = BigDecimal.ZERO;

    @Builder.Default
    private BigDecimal egresosTotales = BigDecimal.ZERO;

    @Builder.Default
    private BigDecimal ingresosTotales = BigDecimal.ZERO;

    private LocalDateTime fechaApertura;

    private LocalDateTime fechaCierre;

    @ManyToOne
    @JoinColumn(name = "caja_id")
    private Caja caja;

    @OneToMany(mappedBy = "corteCaja", cascade = CascadeType.ALL)
    @Builder.Default
    private List<Egreso> egresos = new ArrayList<>();

    @OneToMany(mappedBy = "corteCaja", cascade = CascadeType.ALL)
    @Builder.Default
    private List<Ingreso> ingresos = new ArrayList<>();

    public void addIngreso(Ingreso ingreso) {
        if (this.fechaCierre != null) {
            throw new AppException(CorteCajaErrors.CORTE_YA_CERRADO);
        }
        if (this.ingresos == null) {
            this.ingresos = new ArrayList<>();
        }
        ingreso.setCorteCaja(this);
        this.ingresos.add(ingreso);

        BigDecimal monto = ingreso.getMovimiento().getMonto();
        this.ingresosTotales = safe(this.ingresosTotales).add(monto);
        if (ingreso.getTipoIngreso() == TipoIngreso.VENTA) {
            this.ventasTotales = safe(this.ventasTotales).add(monto);
        }
        this.saldoTotal = safe(this.saldoTotal).add(monto);
    }

    public void addEgreso(Egreso egreso) {
        if (this.fechaCierre != null) {
            throw new AppException(CorteCajaErrors.CORTE_YA_CERRADO);
        }
        if (this.egresos == null) {
            this.egresos = new ArrayList<>();
        }
        egreso.setCorteCaja(this);
        this.egresos.add(egreso);

        BigDecimal monto = egreso.getMovimiento().getMonto();
        this.egresosTotales = safe(this.egresosTotales).add(monto);
        if (egreso.getTipoEgreso() == TipoEgreso.GASTO) {
            this.gastosTotales = safe(this.gastosTotales).add(monto);
        }
        this.saldoTotal = safe(this.saldoTotal).subtract(monto);
    }

    public void cerrar(BigDecimal saldoFinal) {
        cerrar(saldoFinal, null);
    }

    public void cerrar(BigDecimal saldoFinal, BigDecimal efectivoContado) {
        if (this.fechaCierre != null) {
            throw new AppException(CorteCajaErrors.CORTE_YA_CERRADO);
        }
        BigDecimal saldoEsperado = saldoFinal != null ? saldoFinal : safe(this.saldoTotal);
        this.saldoTotal = saldoEsperado;
        BigDecimal contado = efectivoContado != null ? efectivoContado : saldoEsperado;
        this.efectivoContado = contado;
        this.diferencia = contado.subtract(saldoEsperado);
        this.fechaCierre = LocalDateTime.now();
    }

    private BigDecimal safe(BigDecimal value) {
        return value != null ? value : BigDecimal.ZERO;
    }
}
