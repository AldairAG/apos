package com.api.apos.domain.pos.venta.errors;

import org.springframework.http.HttpStatus;

import com.api.apos.middleware.AppError;

public enum VentaErrors implements AppError {
    VENTA_NOT_FOUND("VENTA_NOT_FOUND", "Venta no encontrada", HttpStatus.NOT_FOUND),
    VENTA_YA_EXISTE("VENTA_YA_EXISTE", "La orden ya tiene una venta registrada", HttpStatus.CONFLICT),
    MONTO_PAGO_INSUFICIENTE("MONTO_PAGO_INSUFICIENTE", "El monto de pago es insuficiente para cubrir el total", HttpStatus.BAD_REQUEST),
    CAJA_REQUERIDA("VENTA_CAJA_REQUERIDA", "Debe especificar una caja abierta para registrar la venta", HttpStatus.BAD_REQUEST);

    private final String code;
    private final String message;
    private final HttpStatus status;

    VentaErrors(String code, String message, HttpStatus status) {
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
