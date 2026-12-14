# Architecture Decision Records (ADR)

Decisiones arquitectónicas vigentes de **APOS**. No reinventar ni romper estas fronteras sin un ADR nuevo o pedido explícito del usuario.

## ADR-001 — Dos apps independientes (sin monorepo contracts)

**Decisión:** `frontend/` y `backend/` viven en el mismo repositorio pero son aplicaciones independientes, sin workspaces compartidos ni paquete de contratos común.  
**Por qué:** El backend es Spring Boot (Java 19) y el frontend es Expo / React Native (TypeScript); un paquete compartido de validación no aplica directamente entre ambos runtimes.  
**Consecuencia:** DTOs duales mantenidos de forma consciente; OpenAPI (`springdoc`) es el camino recomendado para automatizar la sincronización.

## ADR-002 — Clean Architecture pragmática en Spring

**Decisión:** Separar el backend en `domain` (entidades JPA + repos + services + enums por contexto), `aplication` (use cases, queries, DTOs, mappers, controllers) y cross-cutting (`config`, `security`, `middleware`, `helpers`).  
**Por qué:** Mantiene fronteras claras entre HTTP, casos de uso y dominio sin introducir mapeos redundantes de un dominio 100% agnóstico a JPA en esta etapa.  
**Consecuencia:** El dominio conoce JPA; las entidades JPA nunca deben exponerse directamente en respuestas HTTP.

## ADR-003 — Features por capas en frontend (Expo / React Native)

**Decisión:** Cada módulo de negocio en `frontend/src/features/` se organiza en `domain` / `application` / `infrastructure` / `presentation` / `store`.  
**Por qué:** Aísla UI (React Native / NativeWind), estado global (Redux Toolkit) y comunicación HTTP (`*Api` / `ApiBase`).  
**Consecuencia:** Ningún componente llama a Axios directamente y ningún slice contiene lógica de negocio compleja.

## ADR-004 — Frontera API = DTOs duales (+ OpenAPI futuro)

**Decisión:** Contratos definidos mediante DTOs Java en `aplication/<contexto>/dto` y tipos TypeScript locales en `features/<feature>/domain/types`.  
**Por qué:** Tipado nativo y ergonómico en ambos stacks.  
**Consecuencia:** Todo cambio en un endpoint exige revisar ambos lados (ver playbook `desarrollo-dtos`).

## ADR-005 — CQRS ligero

**Decisión:** Separar operaciones de escritura (`*UseCase`) y de lectura (`*Query`) en la capa de aplicación, compartiendo la misma base de datos PostgreSQL.  
**Por qué:** Claridad en flujos críticos de POS y finanzas (cobros, cortes de caja, movimientos, descuentos de stock) sin la complejidad de un event bus prematuro.

## ADR-006 — Auth JWT Bearer único

**Decisión:** Un único access token HS256 emitido por `JwtHelper` y validado en `JwtAuthenticationFilter` (`STATELESS`), sin refresh token en base de datos.  
**Por qué:** Simplicidad operativa inicial. Ante un `401`, el cliente limpia sesión y dispara `logout`.  
**Consecuencia:** Sesiones largas en terminales POS requieren re-login al expirar (`jwt.expiration`) o una futura ADR para refresh tokens.

## ADR-007 — Separación de contextos POS, Inventario, Catálogo y Financiero

**Decisión:** Estructurar el dominio en 6 contextos delimitados (`identidad`, `sistema`, `inventario`, `catalogo`, `pos`, `financiero`) con vínculos explícitos por clave foránea y precisión monetaria en `BigDecimal` / `NUMERIC`.  
**Por qué:** Evita mezclar la operación de piso (mesas/órdenes/ventas) con la contabilidad de cajas/cuentas/movimientos y el control de stock por sucursal.  
**Consecuencia:** Las ventas del POS generan ingresos financieros trazables y descuentos de existencias por receta/ingrediente de forma desacoplada.

## ADR-008 — Persistencia Hibernate `ddl-auto=update` (transitorio)

**Decisión:** Usar `spring.jpa.hibernate.ddl-auto=update` durante el desarrollo temprano mientras no exista Flyway/Liquibase.  
**Por qué:** Velocidad de iteración mientras se reconstruye el modelo E-R v2.  
**Consecuencia:** Antes de producción se debe migrar a migraciones versionadas (Flyway) y cambiar a `validate`.

## Cómo añadir un ADR

1. Usar el número siguiente `ADR-00N`.
2. Incluir: **Decisión**, **Por qué**, **Consecuencia**.
3. Actualizar los playbooks de `docs/agents/` si cambia algún flujo de desarrollo.
