package com.api.apos.domain.financiero.gasto;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

public interface EgresoRepository extends JpaRepository<Egreso, Long> {
    List<Egreso> findByCorteCajaId(Long corteCajaId);
    List<Egreso> findByCuentaId(Long cuentaId);
}
