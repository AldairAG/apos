package com.api.apos.domain.identidad.auth;

import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import com.api.apos.domain.identidad.empresa.errors.EmpresaErrors;
import com.api.apos.domain.identidad.usuario.Usuario;
import com.api.apos.domain.identidad.usuario.UsuarioRepository;
import com.api.apos.middleware.AppException;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class AuthService implements UserDetailsService {

    private final UsuarioRepository usuarioRepository;

    @Override
    public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
        return usuarioRepository.findByEmail(username)
                .orElseThrow(() -> new UsernameNotFoundException("Usuario no encontrado con email: " + username));
    }

    public Usuario getCurrentUser() {
        return usuarioRepository.findByEmail(SecurityContextHolder.getContext().getAuthentication().getName())
                .orElseThrow(() -> new RuntimeException("Usuario no encontrado"));
    }

    public Long getCurrentUserId() {
        return ((Usuario)SecurityContextHolder.getContext().getAuthentication().getPrincipal()).getId();
    }

    public Long getCurrentEmpresaId() {
        Usuario usuario = (Usuario) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        if (usuario.getEmpresa() == null) {
            throw new AppException(EmpresaErrors.EMPRESA_NOT_FOUND);
        }
        return usuario.getEmpresa().getId();
    }
}
