package com.api.apos.aplication.identidad.auth.usecase;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.api.apos.aplication.identidad.auth.AuthMapper;
import com.api.apos.aplication.identidad.auth.dto.AuthResponse;
import com.api.apos.aplication.identidad.auth.dto.RegistroRequest;
import com.api.apos.domain.identidad.auth.errors.AuthErrors;
import com.api.apos.domain.identidad.usuario.Usuario;
import com.api.apos.domain.identidad.usuario.UsuarioRepository;
import com.api.apos.helpers.JwtHelper;
import com.api.apos.middleware.AppException;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class RegistroUseCase {

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtHelper jwtHelper;
    private final AuthMapper authMapper;

    @Transactional
    public AuthResponse execute(RegistroRequest request) {
        String email = request.getEmail().trim().toLowerCase();

        if (usuarioRepository.findByEmail(email).isPresent()) {
            throw new AppException(AuthErrors.EMAIL_ALREADY_EXISTS);
        }

        String encodedPassword = passwordEncoder.encode(request.getPassword());
        Usuario usuario = authMapper.toEntity(request, encodedPassword);
        Usuario savedUsuario = usuarioRepository.save(usuario);

        String token = jwtHelper.generateToken(savedUsuario);
        return authMapper.toAuthResponse(savedUsuario, token);
    }
}
