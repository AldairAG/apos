package com.api.apos.domain.financiero.cuenta.errors;

import org.springframework.http.HttpStatus;

import com.api.apos.middleware.AppError;

public enum CuentaErrors implements AppError {
    CUENTA_NOT_FOUND("CUENTA_NOT_FOUND", "Cuenta no encontrada", HttpStatus.NOT_FOUND),
    SALDO_INSUFICIENTE("CUENTA_SALDO_INSUFICIENTE", "Saldo insuficiente en la cuenta", HttpStatus.BAD_REQUEST),
    MONTO_INVALIDO("CUENTA_MONTO_INVALIDO", "El monto debe ser mayor a cero", HttpStatus.BAD_REQUEST),
    CUENTA_ORIGEN_DESTINO_IGUALES("CUENTA_ORIGEN_DESTINO_IGUALES", "La cuenta de origen y destino no pueden ser la misma", HttpStatus.BAD_REQUEST);

    private final String code;
    private final String message;
    private final HttpStatus status;

    CuentaErrors(String code, String message, HttpStatus status) {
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
