package com.api.apos.domain.pos.mesa.errors;

import org.springframework.http.HttpStatus;

import com.api.apos.middleware.AppError;

public enum MesaErrors implements AppError {
    MESA_NOT_FOUND("MESA_NOT_FOUND", "Mesa no encontrada", HttpStatus.NOT_FOUND),
    MESA_NUMERO_DUPLICADO("MESA_NUMERO_DUPLICADO", "Ya existe una mesa con ese número en la sucursal", HttpStatus.CONFLICT),
    MESA_OCUPADA("MESA_OCUPADA", "La mesa se encuentra ocupada", HttpStatus.CONFLICT),
    MESA_CON_ORDENES_ACTIVAS("MESA_CON_ORDENES_ACTIVAS", "La mesa tiene órdenes activas y no puede eliminarse", HttpStatus.CONFLICT);

    private final String code;
    private final String message;
    private final HttpStatus status;

    MesaErrors(String code, String message, HttpStatus status) {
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
