package com.api.apos.aplication.identidad.auth.usecase;

import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.DisabledException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.AuthenticationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.api.apos.aplication.identidad.auth.AuthMapper;
import com.api.apos.aplication.identidad.auth.dto.AuthResponse;
import com.api.apos.aplication.identidad.auth.dto.LoginRequest;
import com.api.apos.domain.identidad.auth.errors.AuthErrors;
import com.api.apos.domain.identidad.usuario.Usuario;
import com.api.apos.domain.identidad.usuario.UsuarioRepository;
import com.api.apos.helpers.JwtHelper;
import com.api.apos.middleware.AppException;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class LoginUseCase {

    private final AuthenticationManager authenticationManager;
    private final UsuarioRepository usuarioRepository;
    private final JwtHelper jwtHelper;
    private final AuthMapper authMapper;

    @Transactional
    public AuthResponse execute(LoginRequest request) {
        String email = request.getEmail().trim().toLowerCase();

        try {
            authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(email, request.getPassword())
            );
        } catch (DisabledException ex) {
            throw new AppException(AuthErrors.USER_INACTIVE, ex);
        } catch (AuthenticationException ex) {
            throw new AppException(AuthErrors.INVALID_CREDENTIALS, ex);
        }

        Usuario usuario = usuarioRepository.findByEmail(email)
                .orElseThrow(() -> new AppException(AuthErrors.USER_NOT_FOUND));

        usuario.actualizarUltimoAcceso();
        usuarioRepository.save(usuario);

        String token = jwtHelper.generateToken(usuario);
        return authMapper.toAuthResponse(usuario, token);
    }
}
