package com.api.apos.domain.pos.detalle_extra;

import java.util.Collection;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface DetalleExtraRepository extends JpaRepository<DetalleExtra, Long> {
    List<DetalleExtra> findByDetalleOrdenId(Long detalleOrdenId);

    void deleteByDetalleOrdenIdIn(Collection<Long> detalleOrdenIds);
}
