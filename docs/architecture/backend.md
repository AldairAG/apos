# Arquitectura — Backend

Stack: **Spring Boot 4.0.3 + Java 19 + Spring Data JPA + PostgreSQL + Spring Security + JWT**.  
Paquete raíz: `com.api.apos`. La capa de aplicación sigue la convención de paquete **`aplication`** (Clean Architecture pragmática).

## Capas y paquetes

```text
backend/src/main/java/com/api/apos/
├── AposApplication.java
├── aplication/                 # (En reconstrucción v2) Controllers, DTOs, mappers, queries, use cases
│   └── <contexto>/
│       ├── controller/
│       ├── dto/
│       ├── error/
│       ├── mapper/
│       ├── query/
│       └── usecase/
├── domain/                     # Entidades JPA, repos, services, enums por contexto
│   ├── identidad/              # empresa, sucursal, usuario, auth
│   ├── sistema/                # categoria, config
│   ├── inventario/             # materiales, existencia
│   ├── catalogo/               # producto, receta, ingrediente, modificador/opcion
│   ├── pos/                    # mesa, orden, detalle_orden, detalle_extra, venta
│   └── financiero/             # cuenta, caja, corte_caja, movimiento, ingreso, gasto(Egreso), transferencia
├── config/                     # SecurityConfig
├── dto/                        # PageResponse, request/AuthRequest, response/JwtResponse (transitorio)
├── enums/                      # Enums heredados (consolidar hacia domain/<contexto>/.../enums)
├── helpers/                    # JwtHelper, ApiResponseWrapper, FileStorageService
├── middleware/                 # AppError, AppException, GenericErrors, GlobalExceptionHandler
├── security/                   # JwtAuthenticationFilter
└── shared/                     # GenericErrors
```

| Capa | Responsabilidad |
|------|-----------------|
| **Domain** | Entidades JPA, enums de dominio, `*Repository`, `*Service`, reglas de invariante |
| **Application (`aplication`)** | `*UseCase` (escritura), `*Query` (lectura), DTOs, mappers, `@RestController` |
| **Cross-cutting** | `SecurityConfig`, `JwtAuthenticationFilter`, `ApiResponseWrapper`, `GlobalExceptionHandler` |

## Estado actual de reconstrucción (rama `recreacion-v2`)

- **Identidad/Auth:** `Usuario`, `UsuarioRepository`, `UsuarioService`, `AuthService`, `AuthErrors`, `SecurityConfig`, `JwtAuthenticationFilter`, `JwtHelper` están implementados.
- **Entidades de dominio:** Están definidas parcialmente en `domain/*`, pero varias entidades son stubs vacíos (`Configuracion`, `Modificador`, `Opcion`, `Mesa`, `Orden`, `DetalleOrden`, `DetalleExtra`, `Venta`, `Transferencia`) y otras presentan errores JPA críticos documentados en [schema.md](../database/schema.md).
- **Capa `aplication/`:** Aún no existen controllers, use cases ni queries bajo `aplication/`; se construirán una vez estabilizado el modelo E-R.

## Seguridad y Auth

Configurado en `com.api.apos.config.SecurityConfig`:

- **Sesión:** `STATELESS` con JWT Bearer único (`JwtHelper`, HS256; sin refresh token).
- **Password:** `BCryptPasswordEncoder`.
- **Usuario:** `Usuario` implementa `UserDetails` usando `email` como `username` y authorities `ROLE_<Rol>`.
- **Roles (`com.api.apos.enums.Rol`):** `ADMINISTRADOR`, `GERENTE`, `MESERO`, `COCINA`, `SIN_ROL`.
- **Rutas públicas actuales en `SecurityConfig`:**
  - `/api/usuarios/auth/registro`
  - `/api/usuarios/auth/login`
  - `/ws/**`
  - `/actuator/**`
- **Resto de endpoints:** requieren JWT válido en `Authorization: Bearer <token>`.
- **CORS:** configurado en `SecurityConfig.corsConfigurationSource()` (revisar orígenes permitidos antes de producción).

## Respuesta HTTP estándar

Todas las respuestas HTTP deben envolverse con `ApiResponseWrapper`:

```json
{
  "success": true,
  "data": {},
  "message": "OPERACION_EXITOSA",
  "codeError": null
}
```

Errores de negocio: `throw new AppException(AppError)` → `GlobalExceptionHandler` → envelope con HTTP status tipado.

## Checklist al agregar un feature backend

1. **Domain:** entidad + enums + repository + service bajo `domain/<contexto>/`.
2. **Persistencia:** validar anotaciones JPA (`@Id`, `@NoArgsConstructor`, `@Enumerated(EnumType.STRING)`, FKs, índices) y actualizar [schema.md](../database/schema.md) y [er-model.wsd](../database/er-model.wsd).
3. **Application:** DTO(s) + mapper + `*UseCase` / `*Query` bajo `aplication/<contexto>/`.
4. **Controller:** `@RestController` + `@RequestMapping("/api/...")`, delgado (parseo → useCase/query → `ApiResponseWrapper`).
5. **Security:** whitelist en `SecurityConfig` solo si el endpoint es público; anotar `@PreAuthorize` cuando aplique por rol.
6. **Errores:** definir `AppError` específicos del contexto y lanzar `AppException`.
7. **Contratos:** alinear DTO TypeScript del frontend cuando el contrato cambie.

## Convenciones

- Mantener el paquete `aplication` para consistencia arquitectónica.
- Prefijo API: `/api`.
- No exponer entidades JPA crudas al cliente (siempre usar DTO + mapper).
- Usar `BigDecimal` para montos monetarios, costos y precios (evitar `Double`).
- Validación de entrada con Bean Validation (`spring-boot-starter-validation`) en DTOs.
- Consolidar enums duplicados: evitar tener el mismo enum en `com.api.apos.enums` y en `domain/<contexto>/.../enums`.

Playbook: [desarrollo-backend](../agents/commands/desarrollo-backend.md)
