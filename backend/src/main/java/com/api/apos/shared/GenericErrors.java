package com.api.apos.shared;

import com.api.apos.middleware.AppError;

import org.springframework.http.HttpStatus;

public enum GenericErrors implements AppError {

    ERROR_ALMACENANDO_ARCHIVO_ARCHIVO_VACIO(
        "ERROR_ALMACENANDO_ARCHIVO_ARCHIVO_VACIO",
        "El archivo está vacío",
        HttpStatus.BAD_REQUEST
    ),
    ERROR_ALMACENANDO_ARCHIVO_ARCHIVO_NO_ENCONTRADO(
        "ERROR_ALMACENANDO_ARCHIVO_ARCHIVO_NO_ENCONTRADO",
        "El archivo no se encontró",
        HttpStatus.NOT_FOUND
    );

    GenericErrors(String code, String message, HttpStatus status) {
        this.code = code;
        this.message = message;
        this.status = status;
    }

    private final String code;
    private final String message;
    private final HttpStatus status;

    @Override
    public String getCode() {
        return code;
    }

    @Override
    public String getMessage() {
        return message;
    }

    @Override
    public HttpStatus getStatus() {
        return status;
    }
    
}
