package com.api.apos.domain.financiero.corte_caja.errors;

import org.springframework.http.HttpStatus;

import com.api.apos.middleware.AppError;

public enum CorteCajaErrors implements AppError {
    CORTE_NOT_FOUND("CORTE_NOT_FOUND", "Corte de caja no encontrado", HttpStatus.NOT_FOUND),
    CORTE_YA_CERRADO("CORTE_YA_CERRADO", "El corte de caja ya se encuentra cerrado", HttpStatus.CONFLICT),
    SIN_CORTE_ACTIVO("SIN_CORTE_ACTIVO", "La caja no tiene un corte activo", HttpStatus.NOT_FOUND);

    private final String code;
    private final String message;
    private final HttpStatus status;

    CorteCajaErrors(String code, String message, HttpStatus status) {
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
