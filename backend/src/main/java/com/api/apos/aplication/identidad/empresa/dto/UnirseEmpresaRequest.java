package com.api.apos.aplication.identidad.empresa.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UnirseEmpresaRequest {

    @NotBlank(message = "El código de la empresa es obligatorio")
    private String codigo;
}
