package com.api.apos.domain.pos.venta;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface VentaRepository extends JpaRepository<Venta, Long> {
    List<Venta> findBySucursalIdOrderByFechaVentaDesc(Long sucursalId);

    List<Venta> findByCorteCajaIdOrderByFechaVentaDesc(Long corteCajaId);

    Optional<Venta> findByOrdenId(Long ordenId);

    boolean existsByOrdenId(Long ordenId);
}
