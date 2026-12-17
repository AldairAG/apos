package com.api.apos.domain.inventario.produccion;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface RegistroProduccionRepository extends JpaRepository<RegistroProduccion, Long> {

    List<RegistroProduccion> findBySucursalIdOrderByFechaDesc(Long sucursalId);
}
