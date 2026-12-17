package com.api.apos.domain.pos.orden;

import java.util.Collection;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.api.apos.domain.pos.orden.enums.EstadoOrden;

@Repository
public interface OrdenRepository extends JpaRepository<Orden, Long> {
    List<Orden> findBySucursalIdOrderByCreatedAtDesc(Long sucursalId);

    List<Orden> findBySucursalIdAndEstadoOrderByCreatedAtDesc(Long sucursalId, EstadoOrden estado);

    List<Orden> findBySucursalIdAndEstadoInOrderByCreatedAtDesc(Long sucursalId, Collection<EstadoOrden> estados);

    boolean existsByMesaIdAndEstadoNotIn(Long mesaId, Collection<EstadoOrden> estados);
}
