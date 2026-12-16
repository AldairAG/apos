package com.api.apos.domain.catalogo.receta.errors;

import org.springframework.http.HttpStatus;

import com.api.apos.middleware.AppError;

public enum RecetaErrors implements AppError {
    RECETA_NOT_FOUND("RECETA_NOT_FOUND", "Receta no encontrada", HttpStatus.NOT_FOUND),
    MATERIAL_PRODUCIDO_REQUERIDO("RECETA_MATERIAL_PRODUCIDO_REQUERIDO", "La receta debe tener un material producido asociado", HttpStatus.BAD_REQUEST);

    private final String code;
    private final String message;
    private final HttpStatus status;

    RecetaErrors(String code, String message, HttpStatus status) {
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
