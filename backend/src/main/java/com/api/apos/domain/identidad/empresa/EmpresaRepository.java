package com.api.apos.domain.identidad.empresa;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

public interface EmpresaRepository extends JpaRepository<Empresa, Long> {
    Optional<Empresa> findByCodigo(String codigo);
    boolean existsByCodigo(String codigo);
}
