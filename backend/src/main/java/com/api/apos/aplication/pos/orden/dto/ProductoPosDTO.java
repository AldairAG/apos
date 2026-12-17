package com.api.apos.aplication.pos.orden.dto;

import java.math.BigDecimal;
import java.util.List;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProductoPosDTO {

    private Long id;
    private String nombre;
    private BigDecimal precio;
    private Boolean disponible;
    private Long categoriaId;
    private String categoriaNombre;
    private List<ModificadorPosDTO> modificadores;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ModificadorPosDTO {
        private Long id;
        private String nombre;
        private List<OpcionPosDTO> opciones;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class OpcionPosDTO {
        private Long id;
        private String nombre;
        private BigDecimal precio;
        private Integer maximo;
    }
}
