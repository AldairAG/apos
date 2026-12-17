package com.api.apos.aplication.identidad.auth;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.api.apos.aplication.identidad.auth.dto.AuthResponse;
import com.api.apos.aplication.identidad.auth.dto.LoginRequest;
import com.api.apos.aplication.identidad.auth.dto.RegistroRequest;
import com.api.apos.aplication.identidad.auth.usecase.LoginUseCase;
import com.api.apos.aplication.identidad.auth.usecase.RegistroUseCase;
import com.api.apos.helpers.ApiResponseWrapper;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/usuarios/auth")
@RequiredArgsConstructor
public class AuthController {

    private final LoginUseCase loginUseCase;
    private final RegistroUseCase registroUseCase;

    @PostMapping("/login")
    public ResponseEntity<ApiResponseWrapper<AuthResponse>> login(@Valid @RequestBody LoginRequest request) {
        AuthResponse response = loginUseCase.execute(request);
        return ResponseEntity.ok(ApiResponseWrapper.success(response));
    }

    @PostMapping("/registro")
    public ResponseEntity<ApiResponseWrapper<AuthResponse>> registro(@Valid @RequestBody RegistroRequest request) {
        AuthResponse response = registroUseCase.execute(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponseWrapper.success(response));
    }
}
