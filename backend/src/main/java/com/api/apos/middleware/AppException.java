package com.api.apos.middleware;

public class AppException extends RuntimeException {

    private final AppError errorCode;

    public AppException(AppError errorCode) {
        super(errorCode.getMessage());
        this.errorCode = errorCode;
    }

    public AppException(AppError errorCode, Throwable cause) {
        super(errorCode.getMessage(), cause);
        this.errorCode = errorCode;
    }

    public AppError getErrorCode() {
        return errorCode;
    }
}