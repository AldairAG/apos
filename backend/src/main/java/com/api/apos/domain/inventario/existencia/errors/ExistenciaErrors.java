package com.api.apos.domain.inventario.existencia.errors;

import org.springframework.http.HttpStatus;

import com.api.apos.middleware.AppError;

public enum ExistenciaErrors implements AppError {
    EXISTENCIA_NOT_FOUND("EXISTENCIA_NOT_FOUND", "Existencia no encontrada", HttpStatus.NOT_FOUND),
    STOCK_INSUFICIENTE("EXISTENCIA_STOCK_INSUFICIENTE", "Stock insuficiente para realizar la operación", HttpStatus.BAD_REQUEST),
    CANTIDAD_INVALIDA("EXISTENCIA_CANTIDAD_INVALIDA", "La cantidad debe ser mayor a cero", HttpStatus.BAD_REQUEST),
    EXISTENCIA_DUPLICADA("EXISTENCIA_DUPLICADA", "Ya existe un registro de existencia para este material en la sucursal", HttpStatus.CONFLICT);

    private final String code;
    private final String message;
    private final HttpStatus status;

    ExistenciaErrors(String code, String message, HttpStatus status) {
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
