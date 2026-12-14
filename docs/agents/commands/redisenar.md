# Comando: `redisenar`

**Invocación:** `comando rediseñar …`, `rediseñar …`, `/redisenar …`  
**Alcance:** Solo presentación visual (layout, tipografía, color, espaciado, ergonomía táctil POS).  
**No hacer:** endpoints, use cases, persistencia, DTOs nuevos, lógica de negocio.

## Entrada esperada del usuario

- Pantalla/componente objetivo (ruta o archivo en `frontend/src/features/.../presentation/`)
- Intención visual (ej. "más rápido de operar en tablet POS", "jerarquía más limpia en caja", "menos ruido visual")
- Restricciones (mantener flujos, acciones críticas y copy de negocio)

## Lecturas previas

- [frontend.md](../../architecture/frontend.md)
- Pantalla/componentes objetivo (`graphify` + `Read`)

## Procedimiento

1. **Preflight** → confirmar que es solo UI.
2. Inspeccionar la pantalla actual y las clases NativeWind / Tailwind usadas.
3. Definir dirección visual clara priorizando legibilidad, velocidad táctil en POS y contraste de estados (mesa libre/ocupada, stock bajo, caja abierta/cerrada).
4. Editar solo `presentation/` (y componentes compartidos si aplica). No tocar slices ni thunks salvo props visuales inevitables.
5. Verificar compatibilidad móvil, tablet POS y web.
6. Cumplir Definition of Done de diseño.

## Salida

- Lista de archivos tocados
- Qué cambió visualmente (1–3 bullets)
- Cómo verlo: `cd frontend && npm start` + ruta en Expo Router
