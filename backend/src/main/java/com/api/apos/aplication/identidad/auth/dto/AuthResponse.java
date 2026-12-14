package com.api.apos.aplication.identidad.auth.dto;

import com.api.apos.domain.identidad.usuario.enums.Rol;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AuthResponse {

    private String token;

    @Builder.Default
    private String type = "Bearer";

    private Long id;
    private String email;
    private String nombre;
    private String apellido;
    private Rol rol;
    private Long sucursalId;
}
