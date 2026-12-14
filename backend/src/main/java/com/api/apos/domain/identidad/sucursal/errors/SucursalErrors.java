package com.api.apos.domain.identidad.sucursal.errors;

import org.springframework.http.HttpStatus;

import com.api.apos.middleware.AppError;

public enum SucursalErrors implements AppError {
    SUCURSAL_NOT_FOUND("SUCURSAL_NOT_FOUND", "Sucursal no encontrada", HttpStatus.NOT_FOUND);

    private final String code;
    private final String message;
    private final HttpStatus status;

    SucursalErrors(String code, String message, HttpStatus status) {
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
