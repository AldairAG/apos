package com.api.apos.domain.catalogo.modificador.errors;

import org.springframework.http.HttpStatus;

import com.api.apos.middleware.AppError;

public enum ModificadorErrors implements AppError {
    MODIFICADOR_NOT_FOUND("MODIFICADOR_NOT_FOUND", "Modificador no encontrado", HttpStatus.NOT_FOUND);

    private final String code;
    private final String message;
    private final HttpStatus status;

    ModificadorErrors(String code, String message, HttpStatus status) {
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
