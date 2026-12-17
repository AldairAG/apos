package com.api.apos.domain.catalogo.modificador.opcion.errors;

import org.springframework.http.HttpStatus;

import com.api.apos.middleware.AppError;

public enum OpcionErrors implements AppError {
    OPCION_NOT_FOUND("OPCION_NOT_FOUND", "Opción de modificador no encontrada", HttpStatus.NOT_FOUND),
    PRECIO_INVALIDO("OPCION_PRECIO_INVALIDO", "El precio de la opción no puede ser negativo", HttpStatus.BAD_REQUEST);

    private final String code;
    private final String message;
    private final HttpStatus status;

    OpcionErrors(String code, String message, HttpStatus status) {
        this.code = code;
        this.message = message;
        this.status = status;
    }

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
