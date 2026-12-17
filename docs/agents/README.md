# Agente APOS — Catálogo de comandos

El agente ejecuta **un comando por tarea**. El usuario invoca con frases como:

- `comando rediseñar: pantalla PosHomeScreen`
- `desarrollo backend: endpoint de órdenes POS`
- `desarrollo fullstack: módulo financiero de cortes de caja`
- `/redisenar CajaScreen`
- `desarrollo dtos: alinear OrdenDto y VentaDto`

## Cómo responde el agente

1. Identificar el comando (tabla abajo).
2. Leer el playbook en `docs/agents/commands/<comando>.md`.
3. Ejecutar [preflight](./protocols/preflight.md).
4. Seguir el playbook paso a paso; no saltar capas.
5. Cumplir [definition-of-done](./protocols/definition-of-done.md).
6. Responder breve: qué cambió, archivos tocados, cómo verificar.

## Catálogo

| Comando | Alias de invocación | Playbook | Cuándo |
|---------|---------------------|----------|--------|
| `redisenar` | rediseñar, redesign, UI polish | [redisenar.md](./commands/redisenar.md) | Solo UI/UX visual; sin lógica de negocio nueva |
| `desarrollo-backend` | backend, API, usecase | [desarrollo-backend.md](./commands/desarrollo-backend.md) | Feature o cambio solo servidor (Spring Boot) |
| `desarrollo-frontend` | frontend, pantalla, hook | [desarrollo-frontend.md](./commands/desarrollo-frontend.md) | Feature o cambio solo cliente (Expo / React Native) |
| `desarrollo-fullstack` | fullstack, módulo completo | [desarrollo-fullstack.md](./commands/desarrollo-fullstack.md) | DTOs + API + UI en un solo flujo |
| `desarrollo-dtos` | contracts, DTO, frontera API | [desarrollo-dtos.md](./commands/desarrollo-dtos.md) | Solo alinear DTOs Java ↔ TypeScript |
| `auditoria-seguridad` | security audit | [auditoria-seguridad.md](./commands/auditoria-seguridad.md) | Revisión auth/secrets/validación |
| `testing` | tests, cobertura | [testing.md](./commands/testing.md) | Añadir o arreglar pruebas |

## Contexto obligatorio (leer bajo demanda)

| Tema | Doc |
|------|-----|
| Visión + stack | [architecture/overview](../architecture/overview.md) |
| Backend | [architecture/backend](../architecture/backend.md) |
| Frontend | [architecture/frontend](../architecture/frontend.md) |
| BD y análisis E-R | [database/schema](../database/schema.md) |
| Diagrama E-R (`.wsd`) | [database/er-model.wsd](../database/er-model.wsd) |
| ADRs | [decisions/architecture-decisions](../decisions/architecture-decisions.md) |

## Reglas globales del agente

- Antes de explorar código: `graphify query|path|explain` (regla del repo).
- No inventar módulos de negocio no pedidos.
- No romper capas ni exponer entidades JPA al cliente.
- No commits ni push salvo pedido explícito.
- Tras editar código: `graphify update .`
- Preferir archivos existentes como plantilla (`domain/identidad/*`, `features/pos/*`, `features/movimiento/*`).
