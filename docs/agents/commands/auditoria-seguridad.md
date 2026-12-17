# Comando: `auditoria-seguridad`

**Invocación:** `auditoria seguridad`, `security audit`, `/auditoria-seguridad`  
**Alcance:** Revisión y remediación segura (hardening). No generar exploits ni PoCs ofensivos.

## Lecturas previas

- [backend.md](../../architecture/backend.md) (auth, security)
- ADR-006 en [architecture-decisions](../../decisions/architecture-decisions.md)

## Checklist

### Auth / sesión

- [ ] Rutas sensibles detrás de `SecurityFilterChain` + JWT
- [ ] Públicos mínimos en `SecurityConfig` (`/api/usuarios/auth/registro`, `/api/usuarios/auth/login`, `/ws/**`, `/actuator/**`)
- [ ] Passwords con BCrypt; `jwt.secret` fuera del repo (vía variable de entorno, no hardcodeado en `application.properties`)
- [ ] Expiración `jwt.expiration` razonable para operación POS
- [ ] Control de acceso por rol (`ADMINISTRADOR`, `GERENTE`, `MESERO`, `COCINA`) y aislamiento por `empresa_id` / `sucursal_id` (multi-tenant)

### Validación / datos

- [ ] Entradas validadas (Bean Validation / reglas en use case)
- [ ] No se filtran `password`, hashes ni tokens en responses DTO
- [ ] Consultas vía JPA/repos (sin concatenar SQL inseguro)
- [ ] Validación de montos negativos o manipulados en ventas, cortes de caja y movimientos financieros

### Config / secretos

- [ ] `DB_URL`, `DB_USER_NAME`, `DB_PASSWORD`, `jwt.secret` solo vía variables de entorno
- [ ] CORS restringido a orígenes legítimos de APOS en `SecurityConfig` (eliminar dominios heredados de otros proyectos)
- [ ] Actuator restringido en producción

### Frontend

- [ ] Tokens no expuestos en logs de consola en producción
- [ ] `API_BASE_URL` configurable por entorno (`EXPO_PUBLIC_API_URL`) con HTTPS en producción
- [ ] Rutas y permisos consistentes según rol JWT en `frontend/src/routes/routes.ts`
- [ ] 401 → logout limpio sin loops infinitos

## Procedimiento

1. Preflight + `graphify` sobre `SecurityConfig`, `JwtAuthenticationFilter`, `JwtHelper`, `ApiBase`.
2. Recorrer checklist; anotar hallazgos con severidad (crítica / media / baja).
3. Aplicar solo remediaciones/hardening pedidos.
4. No proporcionar procedimientos de ataque.

## Salida

- Tabla de hallazgos (severidad, archivo, riesgo, fix)
- Cambios aplicados (si se pidió remediar)
- Riesgos residuales
