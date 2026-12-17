package com.api.apos.domain.financiero.caja;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

public interface CajaRepository extends JpaRepository<Caja, Long> {
    List<Caja> findBySucursalId(Long sucursalId);
}
