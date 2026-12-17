package com.api.apos.domain.identidad.empresa.errors;

import org.springframework.http.HttpStatus;

import com.api.apos.middleware.AppError;

public enum EmpresaErrors implements AppError {
    EMPRESA_NOT_FOUND("EMPRESA_NOT_FOUND", "Empresa no encontrada", HttpStatus.NOT_FOUND),
    CODIGO_INVALIDO("CODIGO_INVALIDO", "Código de empresa inválido o no encontrado", HttpStatus.NOT_FOUND);

    private final String code;
    private final String message;
    private final HttpStatus status;

    EmpresaErrors(String code, String message, HttpStatus status) {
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
