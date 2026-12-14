package com.api.apos.aplication.identidad.usuario.query;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.api.apos.aplication.identidad.usuario.UsuarioMapper;
import com.api.apos.aplication.identidad.usuario.dto.UsuarioDTO;
import com.api.apos.domain.identidad.usuario.Usuario;
import com.api.apos.domain.identidad.usuario.UsuarioRepository;
import com.api.apos.domain.identidad.usuario.errors.UsuarioErrors;
import com.api.apos.middleware.AppException;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class GetUsuarioByIdQuery {

    private final UsuarioRepository usuarioRepository;
    private final UsuarioMapper usuarioMapper;

    @Transactional(readOnly = true)
    public UsuarioDTO execute(Long id) {
        Usuario usuario = usuarioRepository.findById(id)
                .orElseThrow(() -> new AppException(UsuarioErrors.USUARIO_NOT_FOUND));
        return usuarioMapper.toDto(usuario);
    }
}
