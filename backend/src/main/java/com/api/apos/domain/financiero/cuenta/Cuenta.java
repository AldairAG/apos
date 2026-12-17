package com.api.apos.domain.financiero.cuenta;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

import com.api.apos.domain.financiero.cuenta.enums.TipoCuenta;
import com.api.apos.domain.financiero.cuenta.errors.CuentaErrors;
import com.api.apos.domain.financiero.gasto.Egreso;
import com.api.apos.domain.financiero.ingreso.Ingreso;
import com.api.apos.domain.identidad.empresa.Empresa;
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
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "cuentas")
@AllArgsConstructor
@NoArgsConstructor
@Builder
@Data
public class Cuenta {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String nombre;

    @Enumerated(EnumType.STRING)
    private TipoCuenta tipo;

    @Builder.Default
    private BigDecimal saldo = BigDecimal.ZERO;

    private Boolean cuentaDestino;

    @ManyToOne
    @JoinColumn(name = "empresa_id")
    private Empresa empresa;

    @OneToMany(mappedBy = "cuenta", cascade = CascadeType.ALL)
    @Builder.Default
    private List<Egreso> gastos = new ArrayList<>();

    @OneToMany(mappedBy = "cuenta", cascade = CascadeType.ALL)
    @Builder.Default
    private List<Ingreso> ingresos = new ArrayList<>();

    public void acreditar(BigDecimal monto) {
        if (monto == null || monto.compareTo(BigDecimal.ZERO) <= 0) {
            throw new AppException(CuentaErrors.MONTO_INVALIDO);
        }
        BigDecimal saldoActual = this.saldo != null ? this.saldo : BigDecimal.ZERO;
        this.saldo = saldoActual.add(monto);
    }

    public void debitar(BigDecimal monto) {
        if (monto == null || monto.compareTo(BigDecimal.ZERO) <= 0) {
            throw new AppException(CuentaErrors.MONTO_INVALIDO);
        }
        BigDecimal saldoActual = this.saldo != null ? this.saldo : BigDecimal.ZERO;
        if (saldoActual.compareTo(monto) < 0) {
            throw new AppException(CuentaErrors.SALDO_INSUFICIENTE);
        }
        this.saldo = saldoActual.subtract(monto);
    }
}
