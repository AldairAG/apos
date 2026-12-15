package com.api.apos.aplication.identidad.usuario;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.api.apos.aplication.identidad.usuario.dto.UsuarioDTO;
import com.api.apos.aplication.identidad.usuario.query.GetCurrentUser;
import com.api.apos.aplication.identidad.usuario.query.GetUsuarioByIdQuery;
import com.api.apos.aplication.identidad.usuario.query.ListUsuariosBySucursalQuery;
import com.api.apos.aplication.identidad.usuario.query.ListUsuariosQuery;
import com.api.apos.aplication.identidad.usuario.usecase.DeleteUsuarioUseCase;
import com.api.apos.aplication.identidad.usuario.usecase.UpdateUsuarioUseCase;
import com.api.apos.helpers.ApiResponseWrapper;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/usuarios")
@RequiredArgsConstructor
public class UsuarioController {

    private final ListUsuariosQuery listUsuariosQuery;
    private final GetCurrentUser getCurrentUser;
    private final GetUsuarioByIdQuery getUsuarioByIdQuery;
    private final ListUsuariosBySucursalQuery listUsuariosBySucursalQuery;
    private final UpdateUsuarioUseCase updateUsuarioUseCase;
    private final DeleteUsuarioUseCase deleteUsuarioUseCase;

    @GetMapping
    public ResponseEntity<ApiResponseWrapper<List<UsuarioDTO>>> listAll() {
        return ResponseEntity.ok(ApiResponseWrapper.success(listUsuariosQuery.execute()));
    }

    @GetMapping("/actual")
    public ResponseEntity<ApiResponseWrapper<UsuarioDTO>> getCurrentUser() {
        return ResponseEntity.ok(ApiResponseWrapper.success(getCurrentUser.execute()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponseWrapper<UsuarioDTO>> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponseWrapper.success(getUsuarioByIdQuery.execute(id)));
    }

    @GetMapping("/sucursal/{sucursalId}")
    public ResponseEntity<ApiResponseWrapper<List<UsuarioDTO>>> listBySucursal(@PathVariable Long sucursalId) {
        return ResponseEntity.ok(ApiResponseWrapper.success(listUsuariosBySucursalQuery.execute(sucursalId)));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponseWrapper<UsuarioDTO>> update(
            @PathVariable Long id,
            @Valid @RequestBody UsuarioDTO dto) {
        return ResponseEntity.ok(ApiResponseWrapper.success(updateUsuarioUseCase.execute(id, dto)));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponseWrapper<Void>> delete(@PathVariable Long id) {
        deleteUsuarioUseCase.execute(id);
        return ResponseEntity.ok(ApiResponseWrapper.success(null));
    }
}
