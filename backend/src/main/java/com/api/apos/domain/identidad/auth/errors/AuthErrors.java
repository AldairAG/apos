package com.api.apos.domain.identidad.auth.errors;

import org.springframework.http.HttpStatus;

import com.api.apos.middleware.AppError;

public enum AuthErrors implements AppError {
    INVALID_CREDENTIALS("AUTH_INVALID_CREDENTIALS", "Credenciales inválidas", HttpStatus.UNAUTHORIZED),
    EMAIL_ALREADY_EXISTS("AUTH_EMAIL_ALREADY_EXISTS", "El correo electrónico ya está registrado", HttpStatus.CONFLICT),
    USER_NOT_FOUND("AUTH_USER_NOT_FOUND", "Usuario no encontrado", HttpStatus.NOT_FOUND),
    USER_INACTIVE("AUTH_USER_INACTIVE", "El usuario se encuentra inactivo", HttpStatus.FORBIDDEN);

    private final String code;
    private final String message;
    private final HttpStatus status;

    AuthErrors(String code, String message, HttpStatus status) {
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
