package com.api.apos.domain.catalogo.receta;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface RecetaRepository extends JpaRepository<Receta, Long> {

    List<Receta> findByEmpresaId(Long empresaId);
}
