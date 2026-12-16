package com.api.apos.domain.financiero.corte_caja;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

public interface CorteCajaRepository extends JpaRepository<CorteCaja, Long> {
    List<CorteCaja> findByCajaId(Long cajaId);
    List<CorteCaja> findByCajaIdOrderByIdDesc(Long cajaId);
    Optional<CorteCaja> findByCajaIdAndFechaCierreIsNull(Long cajaId);
}
