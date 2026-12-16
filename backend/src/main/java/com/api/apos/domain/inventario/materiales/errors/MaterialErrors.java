package com.api.apos.domain.inventario.materiales.errors;

import org.springframework.http.HttpStatus;

import com.api.apos.middleware.AppError;

public enum MaterialErrors implements AppError {
    MATERIAL_NOT_FOUND("MATERIAL_NOT_FOUND", "Material no encontrado", HttpStatus.NOT_FOUND),
    CANTIDAD_INVALIDA("MATERIAL_CANTIDAD_INVALIDA", "La cantidad por unidad debe ser mayor a cero", HttpStatus.BAD_REQUEST),
    PRECIO_INVALIDO("MATERIAL_PRECIO_INVALIDO", "El precio del material no puede ser negativo", HttpStatus.BAD_REQUEST);

    private final String code;
    private final String message;
    private final HttpStatus status;

    MaterialErrors(String code, String message, HttpStatus status) {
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
