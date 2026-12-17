# Protocolo — Definition of Done

Una tarea de agente está terminada solo si cumple lo aplicable:

## General

- [ ] Alcance pedido cubierto; nada extra no solicitado
- [ ] Convenciones de nombres y carpetas del proyecto APOS
- [ ] Sin secretos en código ni en docs
- [ ] `graphify update .` tras cambios de código
- [ ] Resumen final: cambios, cómo probar, riesgos

## Backend

- [ ] Capas respetadas (`domain` / `aplication` / cross-cutting)
- [ ] Controllers delgados; lógica en use cases / domain services
- [ ] DTOs + mappers (sin exponer entidades JPA)
- [ ] Errores tipados (`AppError` / `AppException`) + `ApiResponseWrapper`
- [ ] Rutas públicas actualizadas en `SecurityConfig` si aplica
- [ ] Montos monetarios en `BigDecimal` y enums con `@Enumerated(EnumType.STRING)`

## Frontend

- [ ] Feature en capas (`domain` / `application` / `infrastructure` / `presentation` / `store`)
- [ ] Store (`frontend/src/store/index.ts`) y rutas (`frontend/src/routes/routes.ts`) actualizados si aplica
- [ ] Tipos alineados con DTOs del backend
- [ ] HTTP solo vía `*Api` / `ApiBase`

## Fullstack / DTOs / Persistencia

- [ ] DTO Java y tipo TS sincronizados
- [ ] Path/método/envelope coinciden
- [ ] Si cambió persistencia: entidades, [schema.md](../../database/schema.md) y [er-model.wsd](../../database/er-model.wsd) al día

## Diseño (`redisenar`)

- [ ] Respeta estilos NativeWind / tokens del proyecto
- [ ] Funcional en móvil, tablet POS y web (responsive)
- [ ] Sin lógica de negocio nueva dentro de componentes visuales
