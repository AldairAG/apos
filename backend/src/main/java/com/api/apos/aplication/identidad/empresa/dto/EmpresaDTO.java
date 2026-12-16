package com.api.apos.aplication.identidad.empresa.dto;

import java.util.List;

import com.api.apos.aplication.financiero.cuenta.dto.CuentaDTO;
import com.api.apos.aplication.identidad.sucursal.dto.SucursalDTO;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class EmpresaDTO {

    private Long id;

    @NotBlank(message = "El nombre de la empresa es obligatorio")
    private String nombre;

    private String codigo;

    private List<SucursalDTO> sucursales;

    private List<CuentaDTO> cuentas;
}
