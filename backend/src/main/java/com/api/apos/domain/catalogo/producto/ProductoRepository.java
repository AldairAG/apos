package com.api.apos.domain.catalogo.producto;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface ProductoRepository extends JpaRepository<Producto, Long> {

    List<Producto> findByEmpresaId(Long empresaId);

    List<Producto> findByEmpresaIdAndDisponibleTrue(Long empresaId);
}
