package com.api.apos.domain.catalogo.modificador;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface ModificadorRepository extends JpaRepository<Modificador, Long> {

    List<Modificador> findByEmpresaId(Long empresaId);
}
