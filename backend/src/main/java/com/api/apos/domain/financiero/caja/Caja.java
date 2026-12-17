package com.api.apos.domain.financiero.caja;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

import com.api.apos.domain.financiero.caja.enums.EstadoCaja;
import com.api.apos.domain.financiero.caja.errors.CajaErrors;
import com.api.apos.domain.financiero.corte_caja.CorteCaja;
import com.api.apos.domain.financiero.gasto.Egreso;
import com.api.apos.domain.financiero.ingreso.Ingreso;
import com.api.apos.domain.identidad.sucursal.Sucursal;
import com.api.apos.middleware.AppException;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import jakarta.persistence.Transient;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "cajas")
@AllArgsConstructor
@NoArgsConstructor
@Builder
@Data
public class Caja {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String nombre;

    @Builder.Default
    private BigDecimal saldo = BigDecimal.ZERO;

    @Builder.Default
    private BigDecimal saldoAnterior = BigDecimal.ZERO;

    private LocalDateTime closedAt;

    private LocalDateTime updateAt;

    @Enumerated(EnumType.STRING)
    @Builder.Default
    private EstadoCaja estadoCaja = EstadoCaja.CERRADA;

    @OneToMany(mappedBy = "caja", cascade = CascadeType.ALL)
    @Builder.Default
    private List<CorteCaja> cortes = new ArrayList<>();

    @ManyToOne
    @JoinColumn(name = "sucursal_id")
    private Sucursal sucursal;

    @Transient
    public Optional<CorteCaja> getCorteActual() {
        if (cortes == null) {
            return Optional.empty();
        }
        return cortes.stream()
                .filter(corte -> corte.getFechaCierre() == null)
                .findFirst();
    }

    public CorteCaja abrirCaja(BigDecimal saldoInicial) {
        if (this.estadoCaja == EstadoCaja.ABIERTA || getCorteActual().isPresent()) {
            throw new AppException(CajaErrors.CAJA_YA_ABIERTA);
        }
        BigDecimal montoInicial = saldoInicial != null ? saldoInicial : BigDecimal.ZERO;
        if (montoInicial.compareTo(BigDecimal.ZERO) < 0) {
            throw new AppException(CajaErrors.SALDO_INICIAL_INVALIDO);
        }

        this.estadoCaja = EstadoCaja.ABIERTA;
        this.saldo = montoInicial;
        this.updateAt = LocalDateTime.now();

        CorteCaja nuevoCorte = CorteCaja.builder()
                .caja(this)
                .saldoInicial(montoInicial)
                .saldoTotal(montoInicial)
                .ingresosTotales(BigDecimal.ZERO)
                .egresosTotales(BigDecimal.ZERO)
                .ventasTotales(BigDecimal.ZERO)
                .gastosTotales(BigDecimal.ZERO)
                .fechaApertura(LocalDateTime.now())
                .build();

        if (this.cortes == null) {
            this.cortes = new ArrayList<>();
        }
        this.cortes.add(nuevoCorte);
        return nuevoCorte;
    }

    public CorteCaja cerrarCaja() {
        return cerrarCaja(null);
    }

    public CorteCaja cerrarCaja(BigDecimal efectivoContado) {
        if (this.estadoCaja != EstadoCaja.ABIERTA) {
            throw new AppException(CajaErrors.CAJA_CERRADA);
        }
        CorteCaja corteActual = getCorteActual()
                .orElseThrow(() -> new AppException(CajaErrors.CAJA_CERRADA));

        BigDecimal saldoActual = this.saldo != null ? this.saldo : BigDecimal.ZERO;
        corteActual.cerrar(saldoActual, efectivoContado);

        this.saldoAnterior = saldoActual;
        this.estadoCaja = EstadoCaja.CERRADA;
        LocalDateTime now = LocalDateTime.now();
        this.closedAt = now;
        this.updateAt = now;

        return corteActual;
    }

    public void addMovimiento(Ingreso ingreso) {
        if (this.estadoCaja != EstadoCaja.ABIERTA) {
            throw new AppException(CajaErrors.CAJA_CERRADA);
        }
        CorteCaja corteActual = getCorteActual()
                .orElseThrow(() -> new AppException(CajaErrors.CAJA_CERRADA));

        if (ingreso == null || ingreso.getMovimiento() == null || ingreso.getMovimiento().getMonto() == null
                || ingreso.getMovimiento().getMonto().compareTo(BigDecimal.ZERO) <= 0) {
            throw new AppException(CajaErrors.MONTO_INVALIDO);
        }

        BigDecimal monto = ingreso.getMovimiento().getMonto();
        corteActual.addIngreso(ingreso);

        BigDecimal saldoActual = this.saldo != null ? this.saldo : BigDecimal.ZERO;
        this.saldo = saldoActual.add(monto);
        this.updateAt = LocalDateTime.now();
    }

    public void addMovimiento(Egreso egreso) {
        if (this.estadoCaja != EstadoCaja.ABIERTA) {
            throw new AppException(CajaErrors.CAJA_CERRADA);
        }
        CorteCaja corteActual = getCorteActual()
                .orElseThrow(() -> new AppException(CajaErrors.CAJA_CERRADA));

        if (egreso == null || egreso.getMovimiento() == null || egreso.getMovimiento().getMonto() == null
                || egreso.getMovimiento().getMonto().compareTo(BigDecimal.ZERO) <= 0) {
            throw new AppException(CajaErrors.MONTO_INVALIDO);
        }

        BigDecimal monto = egreso.getMovimiento().getMonto();
        BigDecimal saldoActual = this.saldo != null ? this.saldo : BigDecimal.ZERO;
        if (saldoActual.compareTo(monto) < 0) {
            throw new AppException(CajaErrors.SALDO_INSUFICIENTE);
        }

        corteActual.addEgreso(egreso);
        this.saldo = saldoActual.subtract(monto);
        this.updateAt = LocalDateTime.now();
    }
}
