package com.api.apos.aplication.identidad.auth;

import java.time.LocalDateTime;

import org.springframework.stereotype.Component;

import com.api.apos.aplication.identidad.auth.dto.AuthResponse;
import com.api.apos.aplication.identidad.auth.dto.RegistroRequest;
import com.api.apos.domain.identidad.usuario.Usuario;
import com.api.apos.domain.identidad.usuario.enums.Rol;

@Component
public class AuthMapper {

    public Usuario toEntity(RegistroRequest request, String encodedPassword) {
        LocalDateTime now = LocalDateTime.now();
        return Usuario.builder()
                .email(request.getEmail().trim().toLowerCase())
                .password(encodedPassword)
                .nombre(request.getNombre())
                .apellido(request.getApellido())
                .telefono(request.getTelefono())
                .lada(request.getLada())
                .sucursalId(request.getSucursalId())
                .rol(request.getRol() != null ? request.getRol() : Rol.SIN_ROL)
                .active(true)
                .fechaRegistro(now)
                .ultimoAcceso(now)
                .createdAt(now)
                .updatedAt(now)
                .build();
    }

    public AuthResponse toAuthResponse(Usuario usuario, String token) {
        return AuthResponse.builder()
                .token(token)
                .type("Bearer")
                .id(usuario.getId())
                .email(usuario.getEmail())
                .nombre(usuario.getNombre())
                .apellido(usuario.getApellido())
                .rol(usuario.getRol())
                .sucursalId(usuario.getSucursalId())
                .build();
    }
}
