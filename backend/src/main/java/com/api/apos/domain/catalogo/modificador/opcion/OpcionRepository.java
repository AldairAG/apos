package com.api.apos.domain.catalogo.modificador.opcion;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface OpcionRepository extends JpaRepository<Opcion, Long> {

    List<Opcion> findByModificadorId(Long modificadorId);
}
