package com.api.apos.aplication.identidad.usuario;

import java.time.LocalDateTime;

import org.springframework.stereotype.Component;

import com.api.apos.aplication.identidad.empresa.EmpresaMapper;
import com.api.apos.aplication.identidad.empresa.dto.EmpresaDTO;
import com.api.apos.aplication.identidad.usuario.dto.UsuarioDTO;
import com.api.apos.domain.identidad.usuario.Usuario;

@Component
public class UsuarioMapper {

    public static UsuarioDTO toDto(Usuario usuario) {
        if (usuario == null) {
            return null;
        }

        
        EmpresaDTO empresa = EmpresaMapper.toDto(usuario.getEmpresa());

        return UsuarioDTO.builder()
                .id(usuario.getId())
                .nombre(usuario.getNombre())
                .apellido(usuario.getApellido())
                .email(usuario.getEmail())
                .telefono(usuario.getTelefono())
                .lada(usuario.getLada())
                .active(usuario.getActive())
                .fechaRegistro(usuario.getFechaRegistro())
                .ultimoAcceso(usuario.getUltimoAcceso())
                .sucursalId(usuario.getSucursalId())
                .rol(usuario.getRol())
                .empresa(empresa)
                .build();
    }

    public void updateEntity(Usuario usuario, UsuarioDTO dto) {
        usuario.actualizarDatos(
                dto.getNombre() != null ? dto.getNombre() : usuario.getNombre(),
                dto.getTelefono() != null ? dto.getTelefono() : usuario.getTelefono(),
                dto.getLada() != null ? dto.getLada() : usuario.getLada()
        );
        if (dto.getApellido() != null) {
            usuario.setApellido(dto.getApellido());
        }
        if (dto.getSucursalId() != null) {
            usuario.setSucursalId(dto.getSucursalId());
        }
        if (dto.getRol() != null) {
            usuario.setRol(dto.getRol());
        }
        usuario.setUpdatedAt(LocalDateTime.now());
    }
}
