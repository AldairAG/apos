package com.api.apos.domain.financiero.caja.errors;

import org.springframework.http.HttpStatus;

import com.api.apos.middleware.AppError;

public enum CajaErrors implements AppError {
    CAJA_NOT_FOUND("CAJA_NOT_FOUND", "Caja no encontrada", HttpStatus.NOT_FOUND),
    CAJA_YA_ABIERTA("CAJA_YA_ABIERTA", "La caja ya se encuentra abierta", HttpStatus.CONFLICT),
    CAJA_CERRADA("CAJA_CERRADA", "La caja se encuentra cerrada", HttpStatus.CONFLICT),
    SALDO_INSUFICIENTE("SALDO_INSUFICIENTE", "Saldo insuficiente en la caja", HttpStatus.BAD_REQUEST),
    MONTO_INVALIDO("MONTO_INVALIDO", "El monto debe ser mayor a cero", HttpStatus.BAD_REQUEST),
    SALDO_INICIAL_INVALIDO("SALDO_INICIAL_INVALIDO", "El saldo inicial no puede ser negativo", HttpStatus.BAD_REQUEST);

    private final String code;
    private final String message;
    private final HttpStatus status;

    CajaErrors(String code, String message, HttpStatus status) {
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
