package com.api.apos.domain.pos.mesa;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface MesaRepository extends JpaRepository<Mesa, Long> {
    List<Mesa> findBySucursalIdOrderByNumeroAsc(Long sucursalId);

    boolean existsBySucursalIdAndNumero(Long sucursalId, Integer numero);

    boolean existsBySucursalIdAndNumeroAndIdNot(Long sucursalId, Integer numero, Long id);
}
