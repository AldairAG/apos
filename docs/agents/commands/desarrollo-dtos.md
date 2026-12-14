# Comando: `desarrollo-dtos`

**Invocación:** `desarrollo dtos …`, `actualizar DTO …`, `contracts …`, `/desarrollo-dtos …`  
**Alcance:** Frontera API (DTOs Java ↔ tipos TypeScript). Sin UI de negocio nueva ni use cases salvo sincronización mínima.

## Lecturas previas

- [backend.md](../../architecture/backend.md)
- [frontend.md](../../architecture/frontend.md)

## Procedimiento

1. Ubicar contexto (`identidad`, `sistema`, `inventario`, `catalogo`, `pos`, `financiero`).
2. Crear/actualizar DTO Java en `backend/src/main/java/com/api/apos/aplication/<contexto>/dto/`.
3. Actualizar mapper si el shape cambió.
4. Espejo TypeScript en `frontend/src/features/<feature>/domain/types/` (y enums en `domain/enum/` si aplica).
5. Buscar consumidores (`graphify` / grep) en backend y frontend.
6. Si el usuario **solo** pidió DTOs: reportar breaking changes y consumidores; editar sincronización solo si lo pide.
7. Si pidió sincronizar consumidores: continuar con backend/frontend o sugerir `desarrollo-fullstack`.

## Reglas

- No exportar entidades JPA ni detalles de Spring Security al cliente
- Mantener envelope `ApiResponseWrapper` (`success`, `data`, `message`, `codeError`)
- Alinear nombres de valores de enums exactamente entre Java y TypeScript
- Códigos `message` / `codeError` estables o documentar breaking changes

## Salida

- Contratos añadidos/cambiados (Java + TS)
- Breaking: sí/no
- Lista de consumidores impactados
