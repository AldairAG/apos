package com.api.apos.aplication.identidad.empresa.usecase;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.api.apos.aplication.identidad.empresa.EmpresaMapper;
import com.api.apos.aplication.identidad.empresa.dto.EmpresaDTO;
import com.api.apos.aplication.identidad.empresa.dto.UnirseEmpresaRequest;
import com.api.apos.domain.identidad.auth.AuthService;
import com.api.apos.domain.identidad.empresa.Empresa;
import com.api.apos.domain.identidad.empresa.EmpresaRepository;
import com.api.apos.domain.identidad.empresa.errors.EmpresaErrors;
import com.api.apos.domain.identidad.usuario.Usuario;
import com.api.apos.domain.identidad.usuario.UsuarioRepository;
import com.api.apos.middleware.AppException;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class JoinEmpresaByCodigoUseCase {

    private final EmpresaRepository empresaRepository;
    private final AuthService authService;
    private final UsuarioRepository usuarioRepository;

    @Transactional
    public EmpresaDTO execute(UnirseEmpresaRequest request) {
        String codigoNormalizado = request.getCodigo().trim().toUpperCase();

        Empresa empresa = empresaRepository.findByCodigo(codigoNormalizado)
                .orElseThrow(() -> new AppException(EmpresaErrors.CODIGO_INVALIDO));

        Usuario usuario = authService.getCurrentUser();
        usuario.setEmpresa(empresa);
        usuarioRepository.save(usuario);

        return EmpresaMapper.toDto(empresa);
    }
}
