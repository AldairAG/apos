package com.api.apos.domain.catalogo.ingrediente.errors;

import org.springframework.http.HttpStatus;

import com.api.apos.middleware.AppError;

public enum IngredienteErrors implements AppError {
    INGREDIENTE_NOT_FOUND("INGREDIENTE_NOT_FOUND", "Ingrediente no encontrado", HttpStatus.NOT_FOUND),
    DESTINO_INVALIDO_XOR("INGREDIENTE_DESTINO_INVALIDO_XOR", "El ingrediente debe pertenecer exactamente a un producto o a una receta, no ambos ni ninguno", HttpStatus.BAD_REQUEST),
    CANTIDAD_INVALIDA("INGREDIENTE_CANTIDAD_INVALIDA", "La cantidad del ingrediente debe ser mayor a cero", HttpStatus.BAD_REQUEST);

    private final String code;
    private final String message;
    private final HttpStatus status;

    IngredienteErrors(String code, String message, HttpStatus status) {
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
