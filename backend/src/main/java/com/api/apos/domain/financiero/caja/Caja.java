package com.api.apos.domain.financiero.caja;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

import com.api.apos.domain.financiero.caja.enums.EstadoCaja;
import com.api.apos.domain.financiero.corte_caja.CorteCaja;
import com.api.apos.domain.identidad.sucursal.Sucursal;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Entity;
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

    private Double saldo;

    private Double saldoAnterior;

    private LocalDateTime closedAt;

    private LocalDateTime updateAt;

    private EstadoCaja estadoCaja;

    @OneToMany(mappedBy = "caja")
    @Builder.Default
    private List<CorteCaja> cortes = new ArrayList<>();

    @Transient
    public Optional<CorteCaja> getCorteActual() {
        return cortes.stream()
                .filter(corte -> corte.getFechaCierre() == null)
                .findFirst();
    }

    @ManyToOne(cascade = CascadeType.ALL)
    @JoinColumn(name = "sucursal_id")
    private Sucursal sucursal;

}
