package com.api.apos.domain.financiero.cuenta;

import java.math.BigDecimal;

import com.api.apos.domain.financiero.cuenta.enums.TipoCuenta;
import com.api.apos.domain.identidad.empresa.Empresa;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;

@Entity
@Table(name = "cuentas")
@AllArgsConstructor
@Builder
@Data
public class Cuenta {

    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String nombre;

    private TipoCuenta tipo;

    private BigDecimal saldo;

    // Indica si la cuenta es de origen o destino, es decir, si es una cuenta de la que se retira dinero o a la que se deposita dinero
    private Boolean cuentaDestino;
    
    @ManyToOne(cascade = CascadeType.ALL)
    private Empresa empresa;
}
