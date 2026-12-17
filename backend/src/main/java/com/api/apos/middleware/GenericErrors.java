package com.api.apos.middleware;

import org.springframework.http.HttpStatus;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public enum GenericErrors implements AppError {

    INTERNAL_ERROR(
            "INTERNAL_ERROR",
            "Ocurrió un error interno",
            HttpStatus.INTERNAL_SERVER_ERROR),

    ERROR_ALMACENANDO_ARCHIVO_ARCHIVO_NO_ENCONTRADO(
        "ERROR_ALMACENANDO_ARCHIVO_ARCHIVO_NO_ENCONTRADO",
        "El archivo no se encontró",
        HttpStatus.NOT_FOUND
    ),

    ERROR_ALMACENANDO_ARCHIVO_ARCHIVO_VACIO(
        "ERROR_ALMACENANDO_ARCHIVO_ARCHIVO_VACIO",
        "El archivo está vacío",
        HttpStatus.BAD_REQUEST
    ),;

    private final String code;
    private final String message;
    private final HttpStatus status;

}
