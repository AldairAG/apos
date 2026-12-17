package com.api.apos.middleware;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import com.api.apos.helpers.ApiResponseWrapper;

@RestControllerAdvice 
public class GlobalExceptionHandler {

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ApiResponseWrapper<Void>> handleValidationException(
            MethodArgumentNotValidException ex) {
        String message = ex.getBindingResult().getFieldErrors().stream()
                .findFirst()
                .map(fieldError -> fieldError.getField() + ": " + fieldError.getDefaultMessage())
                .orElse("La solicitud contiene datos inválidos");

        return ResponseEntity
                .badRequest()
                .body(new ApiResponseWrapper<>(false, null, message, "VALIDATION_ERROR"));
    }

    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ResponseEntity<ApiResponseWrapper<Void>> handleUnreadableRequest(
            HttpMessageNotReadableException ex) {
        return ResponseEntity
                .badRequest()
                .body(new ApiResponseWrapper<>(false, null, "El cuerpo de la solicitud no es válido", "INVALID_REQUEST"));
    }

    @ExceptionHandler (AppException.class)
    public ResponseEntity<ApiResponseWrapper<Void>> handleAppException(
            AppException ex) {

        AppError errorCode = ex.getErrorCode();

        ApiResponseWrapper<Void> response = new ApiResponseWrapper<>( false, null, errorCode.getMessage(), errorCode.getCode());

        response.setSuccess(false);
        response.setData(null);
        response.setMessage(errorCode.getMessage());
        response.setCodeError(errorCode.getCode());

        return ResponseEntity
                .status(errorCode.getStatus())
                .body(response);
    }


    // Errores inesperados del backend
    @ExceptionHandler(Exception.class)
    public ResponseEntity<ApiResponseWrapper<Void>> handleException(
            Exception ex) {

        ApiResponseWrapper<Void> response =
                new ApiResponseWrapper<>(
                        false,
                        null,
                        "Ocurrió un error interno",
                        GenericErrors.INTERNAL_ERROR.getCode()
                );

        return ResponseEntity
                .status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(response);
    }
}