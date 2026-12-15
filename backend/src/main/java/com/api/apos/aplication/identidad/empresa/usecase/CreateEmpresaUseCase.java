package com.api.apos.aplication.identidad.empresa.usecase;

import java.security.SecureRandom;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.api.apos.aplication.identidad.empresa.EmpresaMapper;
import com.api.apos.aplication.identidad.empresa.dto.EmpresaDTO;
import com.api.apos.domain.identidad.auth.AuthService;
import com.api.apos.domain.identidad.empresa.Empresa;
import com.api.apos.domain.identidad.empresa.EmpresaRepository;
import com.api.apos.domain.identidad.usuario.Usuario;
import com.api.apos.domain.identidad.usuario.UsuarioRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class CreateEmpresaUseCase {

    private static final String CODIGO_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    private static final int CODIGO_LENGTH = 8;
    private static final SecureRandom RANDOM = new SecureRandom();

    private final EmpresaRepository empresaRepository;
    private final EmpresaMapper empresaMapper;
    private final AuthService authService;
    private final UsuarioRepository usuarioRepository;

    @Transactional
    public EmpresaDTO execute(EmpresaDTO dto) {
        Usuario usuario = authService.getCurrentUser();

        Empresa empresa = empresaMapper.toEntity(dto);
        empresa.setCodigo(generarCodigoUnico());
        Empresa saved = empresaRepository.save(empresa);

        usuario.setEmpresa(saved);
        usuarioRepository.save(usuario);

        return EmpresaMapper.toDto(saved);
    }

    private String generarCodigoUnico() {
        String codigo;
        do {
            StringBuilder sb = new StringBuilder(CODIGO_LENGTH);
            for (int i = 0; i < CODIGO_LENGTH; i++) {
                sb.append(CODIGO_ALPHABET.charAt(RANDOM.nextInt(CODIGO_ALPHABET.length())));
            }
            codigo = sb.toString();
        } while (empresaRepository.existsByCodigo(codigo));
        return codigo;
    }
}
