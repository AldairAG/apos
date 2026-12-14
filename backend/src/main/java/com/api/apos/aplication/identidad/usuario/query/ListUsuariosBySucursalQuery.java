package com.api.apos.aplication.identidad.usuario.query;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.api.apos.aplication.identidad.usuario.UsuarioMapper;
import com.api.apos.aplication.identidad.usuario.dto.UsuarioDTO;
import com.api.apos.domain.identidad.usuario.UsuarioRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class ListUsuariosBySucursalQuery {

    private final UsuarioRepository usuarioRepository;
    private final UsuarioMapper usuarioMapper;

    @Transactional(readOnly = true)
    public List<UsuarioDTO> execute(Long sucursalId) {
        return usuarioRepository.findBySucursalId(sucursalId).stream()
                .map(usuarioMapper::toDto)
                .toList();
    }
}
