package com.api.apos.domain.identidad.usuario.errors;

import org.springframework.http.HttpStatus;

import com.api.apos.middleware.AppError;

public enum UsuarioErrors implements AppError {
    USUARIO_NOT_FOUND("USUARIO_NOT_FOUND", "Usuario no encontrado", HttpStatus.NOT_FOUND),
    EMAIL_ALREADY_EXISTS("USUARIO_EMAIL_ALREADY_EXISTS", "El correo electrónico ya está registrado", HttpStatus.CONFLICT);

    private final String code;
    private final String message;
    private final HttpStatus status;

    UsuarioErrors(String code, String message, HttpStatus status) {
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
