package com.api.apos.domain.catalogo.ingrediente;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface IngredienteRepository extends JpaRepository<Ingrediente, Long> {

    List<Ingrediente> findByProductoId(Long productoId);

    List<Ingrediente> findByRecetaId(Long recetaId);
}
