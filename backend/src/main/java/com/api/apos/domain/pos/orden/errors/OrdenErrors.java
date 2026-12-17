package com.api.apos.domain.pos.orden.errors;

import org.springframework.http.HttpStatus;

import com.api.apos.middleware.AppError;

public enum OrdenErrors implements AppError {
    ORDEN_NOT_FOUND("ORDEN_NOT_FOUND", "Orden no encontrada", HttpStatus.NOT_FOUND),
    ORDEN_SIN_DETALLES("ORDEN_SIN_DETALLES", "La orden debe contener al menos un producto", HttpStatus.BAD_REQUEST),
    ORDEN_NO_EDITABLE("ORDEN_NO_EDITABLE", "La orden no puede modificarse en su estado actual", HttpStatus.CONFLICT),
    ORDEN_YA_COBRADA("ORDEN_YA_COBRADA", "La orden ya fue cobrada", HttpStatus.CONFLICT),
    ORDEN_YA_CANCELADA("ORDEN_YA_CANCELADA", "La orden ya fue cancelada", HttpStatus.CONFLICT),
    MESA_REQUERIDA_EN_MESA("MESA_REQUERIDA_EN_MESA", "Debe especificar una mesa para órdenes en mesa", HttpStatus.BAD_REQUEST),
    PRODUCTO_NO_DISPONIBLE("PRODUCTO_NO_DISPONIBLE", "El producto no se encuentra disponible", HttpStatus.BAD_REQUEST),
    CANTIDAD_INVALIDA("ORDEN_CANTIDAD_INVALIDA", "La cantidad debe ser mayor a cero", HttpStatus.BAD_REQUEST),
    DESCUENTO_INVALIDO("ORDEN_DESCUENTO_INVALIDO", "El descuento no puede ser negativo ni mayor al subtotal", HttpStatus.BAD_REQUEST);

    private final String code;
    private final String message;
    private final HttpStatus status;

    OrdenErrors(String code, String message, HttpStatus status) {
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
