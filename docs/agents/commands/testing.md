# Comando: `testing`

**Invocación:** `testing …`, `agregar tests …`, `/testing …`  
**Alcance:** Pruebas unitarias/integración según el stack del área tocada.

## Estado del repo

La suite aún está en evolución. Preferir:

- **Backend:** JUnit 5 + Mockito (`spring-boot-starter-test`) sobre UseCases, Queries, Domain Services y reglas de negocio de POS, inventario y finanzas.
- **Frontend:** Jest / React Native Testing Library cuando se configure el runner en `frontend/package.json`.
- No inventar un framework distinto al configurado en el módulo.

## Procedimiento

1. Localizar tooling (`backend/pom.xml`, `frontend/package.json`, tests bajo `backend/src/test`).
2. Si no hay runner configurado en frontend: proponer setup mínimo y pedir confirmación antes de instalar dependencias grandes.
3. Cubrir el camino feliz + 1–2 errores de negocio (`AppException` / validación).
4. No llamar red/BD real en pruebas unitarias; mockear repositorios / `ApiBase`.
5. Nombrar tests según convención del archivo vecino.

## Prioridad de cobertura

1. Reglas financieras: apertura/cierre de `CorteCaja`, cálculo de saldos en `Cuenta`/`Caja`, registro de `Ingreso`/`Egreso`/`Transferencia`.
2. Reglas POS e inventario: creación/cobro de `Orden`/`Venta`, descuento de `Existencia` por `Ingrediente`/`Receta`.
3. Auth y aislamiento por empresa/sucursal (`AuthService`, `UsuarioService`).
4. Hooks que orquestan thunks en frontend.

## Verificación

```bash
cd backend && ./mvnw test
cd frontend && npm run lint
```

## Salida

- Comando exacto para correr tests
- Casos cubiertos
- Huecos conocidos
