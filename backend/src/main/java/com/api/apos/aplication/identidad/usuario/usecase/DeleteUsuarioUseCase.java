package com.api.apos.aplication.identidad.usuario.usecase;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.api.apos.domain.identidad.usuario.Usuario;
import com.api.apos.domain.identidad.usuario.UsuarioRepository;
import com.api.apos.domain.identidad.usuario.errors.UsuarioErrors;
import com.api.apos.middleware.AppException;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class DeleteUsuarioUseCase {

    private final UsuarioRepository usuarioRepository;

    @Transactional
    public void execute(Long id) {
        Usuario usuario = usuarioRepository.findById(id)
                .orElseThrow(() -> new AppException(UsuarioErrors.USUARIO_NOT_FOUND));

        usuario.delete();
        usuarioRepository.save(usuario);
    }
}
