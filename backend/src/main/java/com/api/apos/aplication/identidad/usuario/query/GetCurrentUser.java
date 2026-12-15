package com.api.apos.aplication.identidad.usuario.query;

import org.springframework.stereotype.Service;

import com.api.apos.aplication.identidad.usuario.UsuarioMapper;
import com.api.apos.aplication.identidad.usuario.dto.UsuarioDTO;
import com.api.apos.domain.identidad.auth.AuthService;
import com.api.apos.domain.identidad.usuario.Usuario;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class GetCurrentUser {

    private final AuthService authService;

    public UsuarioDTO execute() {
        Usuario usuario = authService.getCurrentUser();
        return UsuarioMapper.toDto(usuario);
    }
}
