package com.api.apos.aplication.identidad.empresa.usecase;

import java.math.BigDecimal;
import java.security.SecureRandom;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.api.apos.aplication.identidad.empresa.EmpresaMapper;
import com.api.apos.aplication.identidad.empresa.dto.EmpresaDTO;
import com.api.apos.domain.financiero.cuenta.Cuenta;
import com.api.apos.domain.financiero.cuenta.CuentaRepository;
import com.api.apos.domain.financiero.cuenta.enums.TipoCuenta;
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
    private final CuentaRepository cuentaRepository;

    @Transactional
    public EmpresaDTO execute(EmpresaDTO dto) {
        Usuario usuario = authService.getCurrentUser();

        Empresa empresa = empresaMapper.toEntity(dto);
        empresa.setCodigo(generarCodigoUnico());
        Empresa saved = empresaRepository.save(empresa);

        crearCuentasPorDefault(saved);

        usuario.setEmpresa(saved);
        usuarioRepository.save(usuario);

        return EmpresaMapper.toDto(saved);
    }

    private void crearCuentasPorDefault(Empresa empresa) {
        Cuenta cuentaFisica = Cuenta.builder()
                .nombre("Efectivo")
                .tipo(TipoCuenta.FISICA)
                .saldo(BigDecimal.ZERO)
                .cuentaDestino(Boolean.TRUE)
                .empresa(empresa)
                .build();

        Cuenta cuentaDigital = Cuenta.builder()
                .nombre("Digital")
                .tipo(TipoCuenta.DIGITAL)
                .saldo(BigDecimal.ZERO)
                .cuentaDestino(Boolean.TRUE)
                .empresa(empresa)
                .build();

        cuentaRepository.saveAll(List.of(cuentaFisica, cuentaDigital));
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
