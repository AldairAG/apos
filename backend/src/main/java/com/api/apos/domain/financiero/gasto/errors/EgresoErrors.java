package com.api.apos.domain.financiero.gasto.errors;

import org.springframework.http.HttpStatus;

import com.api.apos.middleware.AppError;

public enum EgresoErrors implements AppError {
    EGRESO_NOT_FOUND("EGRESO_NOT_FOUND", "Egreso no encontrado", HttpStatus.NOT_FOUND),
    ORIGEN_REQUERIDO("EGRESO_ORIGEN_REQUERIDO", "Debe especificar una caja o una cuenta para el egreso", HttpStatus.BAD_REQUEST),
    CATEGORIA_NOT_FOUND("CATEGORIA_NOT_FOUND", "Categoria no encontrada", HttpStatus.NOT_FOUND),
    MONTO_INVALIDO("EGRESO_MONTO_INVALIDO", "El monto del egreso debe ser mayor a cero", HttpStatus.BAD_REQUEST);

    private final String code;
    private final String message;
    private final HttpStatus status;

    EgresoErrors(String code, String message, HttpStatus status) {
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
