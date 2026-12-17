package com.api.apos.domain.catalogo.producto.errors;

import org.springframework.http.HttpStatus;

import com.api.apos.middleware.AppError;

public enum ProductoErrors implements AppError {
    PRODUCTO_NOT_FOUND("PRODUCTO_NOT_FOUND", "Producto no encontrado", HttpStatus.NOT_FOUND),
    PRECIO_INVALIDO("PRODUCTO_PRECIO_INVALIDO", "El precio del producto debe ser mayor o igual a cero", HttpStatus.BAD_REQUEST);

    private final String code;
    private final String message;
    private final HttpStatus status;

    ProductoErrors(String code, String message, HttpStatus status) {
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
