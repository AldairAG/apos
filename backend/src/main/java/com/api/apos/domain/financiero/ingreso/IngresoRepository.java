package com.api.apos.domain.financiero.ingreso;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

public interface IngresoRepository extends JpaRepository<Ingreso, Long> {
    List<Ingreso> findByCorteCajaId(Long corteCajaId);
    List<Ingreso> findByCuentaId(Long cuentaId);
}
