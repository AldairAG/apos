# Arquitectura — Frontend

Stack: **React Native 0.85 + Expo 56 + Expo Router + TypeScript + Redux Toolkit + redux-persist + NativeWind (Tailwind CSS) + Axios**.

> **Estado actual:** La arquitectura objetivo es idéntica a la definida en este documento (features por capas + Redux Toolkit + `ApiBase`). Sin embargo, el frontend actual proviene de la iteración anterior del proyecto y presenta **desfases conocidos** respecto a la reconstrucción v2 del backend; se listan al final para su corrección planificada.

## Estructura actual

```text
frontend/src/
├── api/                     # ApiBase (Axios + interceptores JWT), apiTypes
├── app/                     # Expo Router: (auth), (admin), (pos), sucursal/[sucursalId], _layout.tsx
├── components/              # Componentes reutilizables
├── features/                # Módulos por dominio
│   ├── caja/
│   ├── categoria/
│   ├── empresa/
│   ├── inventario/
│   ├── material/
│   ├── mesa/
│   ├── modificador/
│   ├── movimiento/
│   ├── pos/
│   ├── productos/
│   ├── receta/
│   ├── sucursal/
│   └── usuario/
│       ├── auth/
│       └── usuario/
├── helpers/                 # FormatHelpers, CostoMaterialHelpers, etc.
├── routes/                  # routes.ts (rutas, módulos de sucursal, roles y permisos)
├── store/                   # configureStore + redux-persist (AsyncStorage)
└── types/                   # Tipos compartidos de navegación
```

## Capas por feature (arquitectura objetivo)

```text
features/<feature>/
├── domain/                  # Tipos, DTOs y enums del feature
├── application/             # Thunks (createAsyncThunk): usecase/ y query/
├── infrastructure/          # *Api.ts, mappers, storage
├── presentation/            # screens/, components/, forms/, hooks/
└── store/                   # Slice Redux del feature
```

| Capa | Responsabilidad |
|------|-----------------|
| **Domain** | Tipos / DTOs y enums locales del feature |
| **Application** | Thunks (`createAsyncThunk`) separados en `usecase/` (escritura) y `query/` (lectura) |
| **Infrastructure** | `*Api.ts`, mappers, acceso a storage |
| **Presentation** | Screens, components, forms (Formik/Yup o RHF/Zod), custom hooks |
| **Store** | Slice Redux del feature (sin reglas de negocio) |

## Flujo de datos

```text
Screen → Hook → dispatch(thunk) → *Api → ApiBase → Backend
                              ← slice state ← fulfilled/rejected
```

No llamar a Axios directamente desde componentes ni colocar reglas de negocio en los slices.

## Estado global (`frontend/src/store/index.ts`)

Reducers registrados: `auth`, `usuario`, `movimiento`, `sucursal`, `caja`, `categoria`, `material`, `mesa`, `modificador`, `producto`, `pos`, `receta`, `inventario`.

- Persistencia vía `redux-persist` + `AsyncStorage` con `whitelist: ['auth', 'usuario']`.
- `apiBase.setStore(store)` inyecta el store para que el interceptor lea `state.auth.token`.

## Rutas y roles (`frontend/src/routes/routes.ts`)

| Área | Rutas principales |
|------|-------------------|
| Auth | `/`, `/login`, `/register` |
| Admin | `/admin_home`, `/movimientos/*`, `/recetas/*`, `/materiales/*`, `/modificadores/*`, `/productos/ProductosPanel`, `/categorias/categoria` |
| Sucursal | `/sucursal/SeleccionarSucursal`, `/sucursal/[sucursalId]` (`dashboard`, `inventario`, `caja`, `mesas`, `ordenes`) |
| POS | `/pos_home`, `/pos_productos` |

Roles esperados: `ROLE_ADMINISTRADOR`, `ROLE_GERENTE`, `ROLE_MESERO`, `ROLE_COCINA`. Un **401** en `ApiBase` limpia sesión y dispara `logout`.

## Desfases conocidos del frontend (pendientes de corregir)

Estos desfases se documentan para alinear el frontend en una fase posterior sin perder la arquitectura base:

1. **Carpeta `aplication/` vs `application/`:** Varios features usan `aplication/` (una sola `p`) mientras la convención objetivo frontend es `application/`.
2. **Agrupación de features:** Los features están planos en `features/` en lugar de reflejar los 6 contextos del backend (`identidad`, `sistema`, `inventario`, `catalogo`, `pos`, `financiero`) y hay mezcla de singular/plural (`productos/` vs `material/`, `receta/`).
3. **`API_BASE_URL` hardcodeada:** En `frontend/src/api/apiBase.ts` apunta a una IP local fija (`http://192.168.1.4:8080/api`) en vez de una variable de entorno Expo (`EXPO_PUBLIC_API_URL`).
4. **Rutas públicas desalineadas:** `apiBase.ts` lista `/usuarios/registro` y `/usuarios/login`, mientras `SecurityConfig` en backend expone `/api/usuarios/auth/registro` y `/api/usuarios/auth/login`.
5. **Storage inconsistente:** `apiBase.ts` mezcla `WebSessionStorageWrapper` (`sessionStorage`), `localStorage` y `AsyncStorage`. Debe estandarizarse a `AsyncStorage` (o SecureStore en nativo) compatible con iOS/Android/Web.
6. **Permisos por rol incompletos:** En `routes.ts`, `PERMISOS_POR_ROL` y `obtenerRutaInicialPorRol` tienen listas vacías para `GERENTE`, `MESERO` y `COCINA`.
7. **DTOs desfasados frente al nuevo modelo E-R:** Una vez estabilizado el backend v2, alinear DTOs de `pos`, `movimiento`, `caja`, `producto`, `receta` e `inventario`.

## Checklist al agregar un feature frontend

1. Confirmar endpoint y DTO en backend (o coordinar con `desarrollo-fullstack`).
2. Crear `features/<feature>/` respetando las capas (`domain`, `application`, `infrastructure`, `presentation`, `store`).
3. Alinear DTOs TypeScript al contrato Java.
4. Implementar `*Api` → thunk → slice → hook → screen.
5. Registrar reducer en `frontend/src/store/index.ts`.
6. Añadir rutas en `frontend/src/routes/routes.ts` y `frontend/src/app/`.

Playbooks: [desarrollo-frontend](../agents/commands/desarrollo-frontend.md), [rediseñar](../agents/commands/redisenar.md)
