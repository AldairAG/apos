package com.api.apos.domain.financiero.ingreso.errors;

import org.springframework.http.HttpStatus;

import com.api.apos.middleware.AppError;

public enum IngresoErrors implements AppError {
    INGRESO_NOT_FOUND("INGRESO_NOT_FOUND", "Ingreso no encontrado", HttpStatus.NOT_FOUND),
    DESTINO_REQUERIDO("INGRESO_DESTINO_REQUERIDO", "Debe especificar una caja o una cuenta para el ingreso", HttpStatus.BAD_REQUEST),
    MONTO_INVALIDO("INGRESO_MONTO_INVALIDO", "El monto del ingreso debe ser mayor a cero", HttpStatus.BAD_REQUEST);

    private final String code;
    private final String message;
    private final HttpStatus status;

    IngresoErrors(String code, String message, HttpStatus status) {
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
