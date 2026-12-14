# Arquitectura — Visión general

**APOS** es un sistema **Punto de Venta (POS) con gestión financiera** orientado a restaurantes y comercios multisucursal (empresas, sucursales, catálogo con recetas y modificadores, control de inventario por sucursal, operación de mesas/órdenes/ventas en POS, y gestión financiera de cuentas, cajas, cortes de caja, ingresos, egresos y transferencias).

El repositorio tiene **dos aplicaciones independientes** (sin monorepo de workspaces ni paquete de contratos compartido):

```text
apos/
├── backend/           # Spring Boot 4 + Java 19 + JPA + PostgreSQL + Spring Security
├── frontend/          # React Native + Expo 56 + Expo Router + Redux Toolkit + NativeWind
└── docs/              # Documentación de arquitectura, BD, E-R y playbooks de agentes
```

## Stack

| Área | Tecnología |
|------|------------|
| Backend | Java 19, Spring Boot 4.0.3, Spring Web, Spring Data JPA, Spring Security, jjwt 0.11.5, WebSocket, springdoc OpenAPI 2.5, PostgreSQL |
| Frontend | React Native 0.85, React 19, Expo 56, Expo Router, TypeScript, Redux Toolkit, redux-persist, AsyncStorage, NativeWind (Tailwind CSS v3), Formik/Yup, React Hook Form/Zod, Axios, STOMP/SockJS |
| Contratos | DTOs Java (`aplication/.../dto`) + DTOs TypeScript locales por feature (sin paquete compartido) |

> **Nota sobre el estado del frontend:** La arquitectura objetivo se mantiene igual para ambos extremos, pero actualmente el frontend presenta desfases frente a la reconstrucción v2 del backend (rutas, nombres de carpetas y estructura de features) que se alinearán en una fase posterior. Ver detalle en [frontend.md](./frontend.md).

## Scripts principales

```bash
# Backend
cd backend && ./mvnw spring-boot:run
cd backend && ./mvnw test
cd backend && ./mvnw package

# Frontend (Expo)
cd frontend && npm start
cd frontend && npm run android
cd frontend && npm run ios
cd frontend && npm run web
cd frontend && npm run lint
```

## Contextos delimitados (Bounded Contexts)

| Contexto | Responsabilidad |
|----------|-----------------|
| `identidad` | Empresas, sucursales, usuarios, roles y autenticación JWT |
| `sistema` | Categorías transversales y configuración del sistema/sucursal |
| `inventario` | Catálogo de materiales/insumos y existencias por sucursal |
| `catalogo` | Productos vendibles, recetas, ingredientes y modificadores con opciones |
| `pos` | Mesas, órdenes, detalles de orden, extras/modificadores aplicados y ventas |
| `financiero` | Cuentas, cajas, cortes de caja, movimientos, ingresos, egresos y transferencias |

## Principios arquitectónicos vigentes

1. **Clean Architecture pragmática en backend:** `domain` (entidades JPA, enums, repositorios, servicios de dominio) + `aplication` (casos de uso, queries, DTOs, mappers, controllers) + cross-cutting (`config`, `security`, `middleware`, `helpers`).
2. **Features por capas en frontend:** `domain` / `application` / `infrastructure` / `presentation` / `store`.
3. **Sin paquete contracts compartido:** sincronizar DTOs Java ↔ TypeScript de forma consciente (OpenAPI como evolución objetivo).
4. **CQRS ligero:** escritura = `*UseCase`; lectura = `*Query`.
5. **DI de Spring** (inyección por constructor + `@Service` / `@RestController`).
6. **Envelope HTTP uniforme:** `ApiResponseWrapper` (`success`, `data`, `message`, `codeError`).

## Flujo de una petición (escritura)

```text
UI (Screen) → Hook → Thunk → *Api → ApiBase (Axios)
  → JwtAuthenticationFilter → Controller
  → UseCase → Domain Service → JpaRepository → PostgreSQL
  → Mapper → ApiResponseWrapper → Redux → UI
```

## Documentación relacionada

- [Backend](./backend.md)
- [Frontend](./frontend.md)
- [Persistencia JPA y análisis E-R](../database/schema.md)
- [Diagrama E-R (`.wsd`)](../database/er-model.wsd)
- [ADRs](../decisions/architecture-decisions.md)
