package com.api.apos.domain.inventario.existencia;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface ExistenciaRepository extends JpaRepository<Existencia, Long> {

    List<Existencia> findBySucursalId(Long sucursalId);

    Optional<Existencia> findBySucursalIdAndMaterialId(Long sucursalId, Long materialId);

    boolean existsBySucursalIdAndMaterialId(Long sucursalId, Long materialId);
}
