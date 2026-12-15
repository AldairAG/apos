package com.api.apos.aplication.identidad.usuario.dto;

import java.time.LocalDateTime;

import com.api.apos.aplication.identidad.empresa.dto.EmpresaDTO;
import com.api.apos.domain.identidad.usuario.enums.Rol;
import com.fasterxml.jackson.annotation.JsonProperty;

import jakarta.validation.constraints.Email;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UsuarioDTO {

    private Long id;
    private String nombre;
    private String apellido;

    @Email(message = "El email debe tener un formato válido")
    private String email;

    @JsonProperty(access = JsonProperty.Access.WRITE_ONLY)
    private String password;

    private String telefono;
    private String lada;
    private Boolean active;
    private LocalDateTime fechaRegistro;
    private LocalDateTime ultimoAcceso;
    private Long sucursalId;
    private Rol rol;
    
    private EmpresaDTO empresa;
}
