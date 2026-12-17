# Comando: `desarrollo-frontend`

**Invocación:** `desarrollo frontend …`, `comando frontend …`, `/desarrollo-frontend …`  
**Alcance:** UI (React Native / Expo) + estado Redux + consumo API.  
**Asume:** endpoint/DTOs ya existen en backend (si no → `desarrollo-fullstack` o avisar).

## Lecturas previas

- [frontend.md](../../architecture/frontend.md)
- Revisar desfases conocidos en `frontend.md` antes de replicar patrones heredados
- Feature espejo más cercano en `frontend/src/features/` (`pos`, `productos`, `movimiento`, `caja`)

## Orden de implementación

```text
1. Confirmar DTO/endpoint en backend (OpenAPI o código Java)
2. domain/           → types y enums
3. infrastructure/   → *Api.ts (+ mappers)
4. application/      → createAsyncThunk (usecase/ y query/)
5. store/            → slice Redux
6. presentation/     → hooks, forms, components, screens
7. Registrar reducer en frontend/src/store/index.ts
8. Registrar ruta en frontend/src/routes/routes.ts y frontend/src/app/
```

## Flujo de datos obligatorio

```text
Screen → Hook → dispatch(thunk) → *Api → ApiBase → API → slice → UI
```

No llamar Axios desde componentes; no poner reglas de negocio en el slice.

## Reglas UI

- Reutilizar `frontend/src/components/` y estilos NativeWind
- Considerar uso en móvil, tablet POS y web (Expo Router)
- Respetar permisos por rol en `frontend/src/routes/routes.ts` (`ADMINISTRADOR`, `GERENTE`, `MESERO`, `COCINA`)
- Si el pedido es "rediseñar" + feature nueva: primero funcional, luego `redisenar`

## Verificación

```bash
cd frontend && npm start
cd frontend && npm run lint
```

## Salida

- Rutas/pantallas nuevas
- Archivos por capa
- Dependencias de API asumidas
