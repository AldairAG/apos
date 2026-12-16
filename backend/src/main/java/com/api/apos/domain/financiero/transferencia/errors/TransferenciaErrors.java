package com.api.apos.domain.financiero.transferencia.errors;

import org.springframework.http.HttpStatus;

import com.api.apos.middleware.AppError;

public enum TransferenciaErrors implements AppError {
    TRANSFERENCIA_NOT_FOUND("TRANSFERENCIA_NOT_FOUND", "Transferencia no encontrada", HttpStatus.NOT_FOUND),
    ORIGEN_REQUERIDO("TRANSFERENCIA_ORIGEN_REQUERIDO", "Debe especificar una cuenta o una caja de origen", HttpStatus.BAD_REQUEST),
    DESTINO_REQUERIDO("TRANSFERENCIA_DESTINO_REQUERIDO", "Debe especificar una cuenta de destino", HttpStatus.BAD_REQUEST),
    MONTO_INVALIDO("TRANSFERENCIA_MONTO_INVALIDO", "El monto de la transferencia debe ser mayor a cero", HttpStatus.BAD_REQUEST);

    private final String code;
    private final String message;
    private final HttpStatus status;

    TransferenciaErrors(String code, String message, HttpStatus status) {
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
