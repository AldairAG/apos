# Comando: `desarrollo-fullstack`

**Invocación:** `desarrollo fullstack …`, `módulo completo …`, `/desarrollo-fullstack …`  
**Alcance:** DTOs + Backend Spring Boot + Frontend Expo/React Native en un solo flujo ordenado.

## Lecturas previas

- [overview](../../architecture/overview.md)
- Playbooks: [desarrollo-dtos](./desarrollo-dtos.md), [desarrollo-backend](./desarrollo-backend.md), [desarrollo-frontend](./desarrollo-frontend.md)
- Si hay BD: [schema.md](../../database/schema.md) y [er-model.wsd](../../database/er-model.wsd)

## Pipeline (no reordenar)

```text
A. Aclarar dominio, contexto y casos de uso (lista corta)
B. Persistencia   → entidades JPA + actualizar schema.md / er-model.wsd (si aplica)
C. Backend DTOs   → dto + mapper + UseCase|Query + Controller + Security
D. Frontend       → domain → infrastructure → application → store → presentation → rutas
E. DoD            → protocols/definition-of-done.md
F. graphify update .
```

## Criterios de sincronización

| Elemento | Debe coincidir |
|----------|----------------|
| Path API | `*Api` frontend ↔ `@RequestMapping` backend |
| Shape body/query | DTO Java ↔ types TS |
| Response `data` | Mapper/DTO ↔ tipos UI |
| Auth | `JwtAuthenticationFilter` ↔ token en `ApiBase` / roles en `routes.ts` |
| Errores | `codeError` / `message` ↔ alertas / UX |

## Anti-patrones

- Empezar por UI inventando endpoints sin alinear al modelo de dominio
- Exponer entidades JPA al cliente
- Usar `Double` para dinero en backend
- Entregar backend sin security wire-up o frontend sin store/ruta

## Salida

- Mapa feature: DTOs → endpoints → pantallas
- Cómo levantar: `cd backend && ./mvnw spring-boot:run` + `cd frontend && npm start`
- Checklist de prueba manual (3–6 pasos)
