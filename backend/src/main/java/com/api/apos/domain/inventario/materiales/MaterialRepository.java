package com.api.apos.domain.inventario.materiales;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.api.apos.domain.inventario.materiales.enums.TipoMaterial;

@Repository
public interface MaterialRepository extends JpaRepository<Material, Long> {

    List<Material> findByEmpresaId(Long empresaId);

    List<Material> findByEmpresaIdAndTipoMaterial(Long empresaId, TipoMaterial tipoMaterial);
}
