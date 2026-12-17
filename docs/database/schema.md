# Base de datos — Persistencia JPA y Análisis E-R

ORM: **Spring Data JPA / Hibernate** · DB: **PostgreSQL** · Entidades: `com.api.apos.domain.*`  
Diagrama visual E-R: **[er-model.wsd](./er-model.wsd)** (PlantUML ER)

Actualmente el esquema evoluciona con `spring.jpa.hibernate.ddl-auto=update`. **No hay Flyway/Liquibase** todavía; documentar todo cambio de modelo aquí y en `er-model.wsd`, y migrar a migraciones versionadas antes de producción.

---

## 1. Inventario de entidades actuales (`backend/src/main/java/com/api/apos/domain/`)

| Contexto | Entidad Java | Tabla actual | Estado actual |
|----------|--------------|--------------|---------------|
| `identidad` | `Empresa` | `empresas` | Implementada con defectos JPA |
| `identidad` | `Sucursal` | `sucursales` | Implementada con defectos JPA |
| `identidad` | `Usuario` | `usuarios` | Implementada (falta FK `sucursal_id` / `empresa_id` y `UNIQUE` en `email`) |
| `sistema` | `Categoria` | `categorias` | Implementada con defectos JPA |
| `sistema` | `Configuracion` | `configuraciones` | Implementada |
| `inventario` | `Material` | `materiales` | Implementada con defectos JPA |
| `inventario` | `Existencia` | `existencias` | Implementada con cardinalidad invertida |
| `catalogo` | `Producto` | `productos` | Implementada con defectos JPA |
| `catalogo` | `Receta` | `recetas` + `receta_procedimientos` | Implementada con defectos JPA |
| `catalogo` | `Ingrediente` | `ingredientes` | Implementada con defectos JPA |
| `catalogo` | `Modificador` | `modificadores` + `producto_modificadores` | Implementada |
| `catalogo` | `Opcion` | `opciones` | Implementada |
| `pos` | `Mesa` | `mesas` | Implementada |
| `pos` | `Orden` | `ordenes` | Implementada |
| `pos` | `DetalleOrden` | `detalles_orden` | Implementada |
| `pos` | `DetalleExtra` | `detalles_extra` | Implementada |
| `pos` | `Venta` | `ventas` | Implementada |
| `financiero` | `Cuenta` | `cuentas` | Implementada con defectos JPA |
| `financiero` | `Caja` | `cajas` | Implementada con defectos JPA |
| `financiero` | `CorteCaja` | `cajas` **(colisión)** | Implementada con defectos críticos |
| `financiero` | `Movimiento` | `movimientos` | Implementada incompleta |
| `financiero` | `Ingreso` | `ingresos` | Implementada con defectos JPA |
| `financiero` | `Egreso` | `egresos` | Implementada con defectos JPA |
| `financiero` | `Transferencia` | `transferencias` | Implementada |

---

## 2. Análisis del modelo E-R actual — Hallazgos críticos y defectos JPA

La inspección directa de las 24 clases bajo `com.api.apos.domain` revela defectos que **impiden arrancar Hibernate** o generan inconsistencias de integridad referencial. Deben corregirse antes de construir la capa `aplication/`:

### Críticos (bloquean el arranque o corrompen el esquema)

1. **Falta `@Id` y `@NoArgsConstructor` en 13 entidades:**  
   `Empresa`, `Sucursal`, `Material`, `Existencia`, `Producto`, `Receta`, `Ingrediente`, `Cuenta`, `Caja`, `CorteCaja`, `Movimiento`, `Ingreso` y `Egreso` declaran `@GeneratedValue` sin `@Id` y tienen `@AllArgsConstructor` sin `@NoArgsConstructor` (solo `Usuario` y `Categoria` tienen `@Id`, y `Categoria` tampoco tiene `@NoArgsConstructor`). Hibernate exige `@Id` y constructor sin argumentos en toda `@Entity`.
2. **Colisión de nombre de tabla en `CorteCaja`:**  
   `CorteCaja` declara `@Table(name = "cajas")`, colisionando con `Caja`. Debe renombrarse a `@Table(name = "cortes_caja")`. Además, `Caja` declara `@OneToMany(mappedBy = "caja") List<CorteCaja> cortes`, pero `CorteCaja` **no tiene el campo `caja`** (`@ManyToOne @JoinColumn(name = "caja_id")`).
3. **Cardinalidad invertida entre `Existencia`, `Sucursal` y `Material`:**  
   - `Sucursal` y `Material` tienen `@ManyToOne @JoinColumn(name = "existencia_id") private List<Existencia> existencias;` (inválido en JPA: `@ManyToOne` sobre `List`).
   - `Existencia` tiene `@OneToMany(mappedBy = "existencia") private Sucursal sucursal;` y `@OneToMany(mappedBy = "existencia") private Material material;` (inválido: `@OneToMany` sobre entidad única).
   - **Corrección:** `Sucursal 1──* Existencia *──1 Material`. `Existencia` debe poseer `@ManyToOne @JoinColumn(name = "sucursal_id", nullable = false)` y `@ManyToOne @JoinColumn(name = "material_id", nullable = false)`, con restricción `UNIQUE (sucursal_id, material_id)` y el campo `existencia_minima` (usado por el frontend en `EditarExistenciaMinima`).
4. **Propiedades `mappedBy` rotas o faltantes:**
   - `Empresa.categorias` usa `mappedBy = "empresa"`, pero `Categoria` no tiene campo `empresa` (`empresa_id`).
   - `Cuenta.ingresos` usa `mappedBy = "cuenta"`, pero `Ingreso` no tiene campo `cuenta` (`cuenta_id`).
   - `CorteCaja` declara `@OneToMany List<Egreso> egresos` y `@OneToMany List<Ingreso> ingresos` **sin `mappedBy = "corteCaja"`**, lo que provocaría tablas intermedias duplicadas además de la FK `corte_caja_id` ya declarada en `Egreso` e `Ingreso`.

### Altos (integridad de dominio y datos financieros)

5. **`CascadeType.ALL` peligroso en lados `@ManyToOne`:**  
   `Sucursal.empresa`, `Cuenta.empresa` y `Caja.sucursal` tienen `@ManyToOne(cascade = CascadeType.ALL)`. Eliminar un hijo podría intentar eliminar en cascada la `Empresa` o `Sucursal` padre. Quitar `cascade` del lado `@ManyToOne`.
6. **Aislamiento multi-tenant incompleto:**  
   - `Producto` y `Material` no tienen FK a `Empresa` (`empresa_id`) ni a `Categoria` (`categoria_id`).
   - `Usuario` guarda `Long sucursalId` sin FK y no tiene `empresa_id` ni índice `UNIQUE` en `email`.
7. **Precisión monetaria inconsistente (`Double` vs `BigDecimal`):**  
   `Caja` (`saldo`, `saldoAnterior`), `Material` (`precioPorUnidad`, `precioUnitario`) y `Receta` (`costoTotal`) usan `Double` (error de coma flotante), mientras `Producto`, `Cuenta`, `CorteCaja` y `Movimiento` usan `BigDecimal`. Estandarizar todo valor monetario a `BigDecimal` (`NUMERIC(12,2)` o `NUMERIC(12,4)` para costos unitarios).
8. **Enums sin `@Enumerated(EnumType.STRING)` y duplicados:**  
   - `Categoria.tipo`, `Cuenta.tipo`, `Caja.estadoCaja`, `Ingreso.tipoIngreso` y `Egreso.tipoEgreso` omiten `@Enumerated(EnumType.STRING)` (JPA usará `ORDINAL`, frágil ante reordenamientos).
   - Existen enums duplicados en `com.api.apos.enums.*` y en `com.api.apos.domain.<contexto>.*.enums.*` (`TipoCategoria`, `TipoCuenta`, `EstadoCaja`, `TipoMaterial`, `UnidadMedida`, etc.). Consolidar en una única fuente de verdad por contexto.
9. **Referencias sueltas por `Long` y modelo `Movimiento` incompleto:**  
   - `Receta.idMaterial`, `Ingreso.ventaId`, `Egreso.materialId` y `Usuario.sucursalId` son `Long` sin integridad referencial.
   - `Movimiento` solo enlaza 1:1 con `Egreso`; faltan los enlaces a `Ingreso` y `Transferencia`, además de `descripcion`, `metodo_pago`, `estado`, `usuario_id` y `empresa_id` (requeridos por el dominio financiero).
   - `Ingrediente` tiene FKs opcionales simultáneas a `producto_id` y `receta_id`: agregar regla/check para que pertenezca exactamente a un `Producto` o a una `Receta` (XOR).

---

## 3. Modelo Entidad-Relación objetivo (normalizado)

El diagrama completo está definido en **[docs/database/er-model.wsd](./er-model.wsd)**. Resumen por contexto delimitado:

### 3.1 Contexto `identidad`

```text
Empresa 1──* Sucursal 1──* Usuario
Empresa 1──* Usuario
```

| Tabla | Claves / Restricciones clave | Notas |
|-------|------------------------------|-------|
| `empresas` | PK `id` | Raíz multi-tenant del sistema |
| `sucursales` | PK `id`, FK `empresa_id → empresas.id` | Unidad operativa (inventario, cajas, mesas, órdenes) |
| `usuarios` | PK `id`, `UNIQUE(email)`, FK `empresa_id → empresas.id`, FK nullable `sucursal_id → sucursales.id` | `rol` (`Rol` STRING), `password` BCrypt, `active`, auditoría |

### 3.2 Contexto `sistema`

```text
Empresa 1──* Categoria
Empresa 1──* Configuracion
Sucursal 0..1──* Configuracion
```

| Tabla | Claves / Restricciones clave | Notas |
|-------|------------------------------|-------|
| `categorias` | PK `id`, FK `empresa_id → empresas.id`, `UNIQUE(empresa_id, tipo, nombre)` | `tipo` (`TipoCategoria`: `MATERIAL`, `PRODUCTO`, `GASTO`, `INGRESO`, `RECETA`) |
| `configuraciones` *(stub)* | PK `id`, FK `empresa_id → empresas.id`, FK nullable `sucursal_id → sucursales.id`, `UNIQUE(empresa_id, sucursal_id, clave)` | Parámetros clave-valor por empresa o sucursal (impuestos, moneda, impresión POS) |

### 3.3 Contexto `inventario`

```text
Empresa 1──* Material 1──* Existencia *──1 Sucursal
Categoria 0..1──* Material
```

| Tabla | Claves / Restricciones clave | Notas |
|-------|------------------------------|-------|
| `materiales` | PK `id`, FK `empresa_id → empresas.id`, FK nullable `categoria_id → categorias.id` | `unidad_medida`, `tipo_material`, `cantidad_por_unidad`, `precio_por_unidad` (`NUMERIC`), `precio_unitario` (`NUMERIC`) |
| `existencias` | PK `id`, FK `sucursal_id → sucursales.id`, FK `material_id → materiales.id`, `UNIQUE(sucursal_id, material_id)` | `cantidad_disponible`, `existencia_minima`, `updated_at` |

### 3.4 Contexto `catalogo`

```text
Empresa 1──* Producto *──0..1 Categoria
Empresa 1──* Receta *──1 Material (material producido)
Receta 1──* receta_procedimientos (ElementCollection)
Producto 1──* Ingrediente *──1 Material
Receta   1──* Ingrediente *──1 Material
Empresa 1──* Modificador 1──* Opcion
Producto *──* Modificador (vía producto_modificadores)
```

| Tabla | Claves / Restricciones clave | Notas |
|-------|------------------------------|-------|
| `productos` | PK `id`, FK `empresa_id → empresas.id`, FK nullable `categoria_id → categorias.id` | `precio`, `costo_produccion`, `margen_ganancia`, `markup`, `aportacion_gastos_fijos`, `disponible` |
| `recetas` | PK `id`, FK `empresa_id → empresas.id`, FK `material_producido_id → materiales.id` | `tiempo_preparacion`, `costo_total` (`NUMERIC`). Toda receta produce un `Material` |
| `receta_procedimientos` | FK `receta_id → recetas.id`, `orden` | Pasos ordenados (`@ElementCollection`) |
| `ingredientes` | PK `id`, FK `material_id → materiales.id`, FK nullable `producto_id`, FK nullable `receta_id` | Regla XOR: `(producto_id IS NOT NULL) <> (receta_id IS NOT NULL)` |
| `modificadores` *(stub)* | PK `id`, FK `empresa_id → empresas.id` | Agrupador de extras/personalizaciones (ej. "Tamaño", "Extras") |
| `opciones` *(stub)* | PK `id`, FK `modificador_id → modificadores.id`, FK nullable `material_id → materiales.id` | `nombre`, `precio`, `costo`, `maximo` |
| `producto_modificadores` *(N:M)* | PK `(producto_id, modificador_id)` | Asocia modificadores aplicables a cada producto |

### 3.5 Contexto `pos`

```text
Sucursal 1──* Mesa 1──* Orden *──1 Sucursal
Usuario  1──* Orden (mesero/cajero)
Orden    1──* DetalleOrden *──1 Producto
DetalleOrden 1──* DetalleExtra *──1 Opcion
Orden    1──0..1 Venta *──1 CorteCaja
```

| Tabla | Claves / Restricciones clave | Notas |
|-------|------------------------------|-------|
| `mesas` *(stub)* | PK `id`, FK `sucursal_id → sucursales.id`, `UNIQUE(sucursal_id, numero)` | `numero`, `nombre`, `estado` (`EstadoMesa`: `LIBRE`, `OCUPADA`, `RESERVADA`) |
| `ordenes` *(stub)* | PK `id`, FK `sucursal_id`, FK nullable `mesa_id → mesas.id`, FK `usuario_id → usuarios.id` | `tipo` (`TipoOrden`), `estado` (`EstadoOrden`), `subtotal`, `descuento`, `total`, timestamps |
| `detalles_orden` *(stub)* | PK `id`, FK `orden_id → ordenes.id`, FK `producto_id → productos.id` | `cantidad`, `precio_unitario`, `subtotal`, `notas` |
| `detalles_extra` *(stub)* | PK `id`, FK `detalle_orden_id → detalles_orden.id`, FK `opcion_id → opciones.id` | `cantidad`, `precio_unitario`, `subtotal` |
| `ventas` *(stub)* | PK `id`, `UNIQUE` FK `orden_id → ordenes.id`, FK `sucursal_id`, FK `corte_caja_id → cortes_caja.id`, FK `usuario_id` | `subtotal`, `descuento`, `impuestos`, `total`, `estado_pago`, `fecha_venta`. El método de pago vive en `movimientos.metodo_pago` por cada `Ingreso` asociado |

### 3.6 Contexto `financiero`

```text
Empresa  1──* Cuenta
Sucursal 1──* Caja 1──* CorteCaja
Movimiento 1──0..1 Ingreso *──0..1 Cuenta / CorteCaja / Venta
Movimiento 1──0..1 Egreso  *──0..1 Cuenta / CorteCaja / Sucursal / Categoria / Material
Movimiento 1──0..1 Transferencia (*──0..1 Cuenta / CorteCaja origen, *──0..1 Cuenta / CorteCaja destino)
```

| Tabla | Claves / Restricciones clave | Notas |
|-------|------------------------------|-------|
| `cuentas` | PK `id`, FK `empresa_id → empresas.id` | `nombre`, `tipo` (`TipoCuenta`: `FISICA`, `DIGITAL`, `DEUDA`), `saldo` (`NUMERIC`), `cuenta_destino` |
| `cajas` | PK `id`, FK `sucursal_id → sucursales.id` | `nombre`, `saldo` (`NUMERIC`), `saldo_anterior` (`NUMERIC`), `estado_caja` (`EstadoCaja`), `closed_at`, `updated_at` |
| `cortes_caja` | PK `id`, FK `caja_id → cajas.id`, FK `usuario_id → usuarios.id` | `saldo_inicial`, `saldo_total`, `ventas_totales`, `ingresos_totales`, `egresos_totales`, `gastos_totales`, `fecha_apertura`, `fecha_cierre` (null = corte abierto) |
| `movimientos` | PK `id`, FK `empresa_id → empresas.id`, FK `usuario_id → usuarios.id` | Encabezado contable común: `monto` (`NUMERIC`), `descripcion`, `metodo_pago`, `estado`, `created_at`, `updated_at`. Regla XOR: especializa exactamente a un `Ingreso`, `Egreso` o `Transferencia` |
| `ingresos` | PK `id`, `UNIQUE` FK `movimiento_id → movimientos.id`, FK nullable `cuenta_id`, FK nullable `corte_caja_id`, FK nullable `venta_id → ventas.id` | `tipo_ingreso` (`TipoIngreso`: `ENTRADA`, `VENTA`). Regla XOR: `(cuenta_id IS NOT NULL) <> (corte_caja_id IS NOT NULL)`. Permite pagos divididos (1 `Venta` → N `Ingreso`) |
| `egresos` | PK `id`, `UNIQUE` FK `movimiento_id → movimientos.id`, FK nullable `cuenta_id`, FK nullable `corte_caja_id`, FK nullable `sucursal_id → sucursales.id`, FK nullable `categoria_id → categorias.id`, FK nullable `material_id → materiales.id` | `tipo_egreso` (`TipoEgreso`: `SALIDA`, `TRANSFERENCIA`, `COMPRA`, `GASTO`), `cantidad_compra` (cuando es `COMPRA`). Regla XOR: `(cuenta_id IS NOT NULL) <> (corte_caja_id IS NOT NULL)`. Si `material_id` está presente, `sucursal_id` indica la sucursal destino en `existencias` |
| `transferencias` *(stub)* | PK `id`, `UNIQUE` FK `movimiento_id → movimientos.id`, FK nullable `cuenta_origen_id`, FK nullable `cuenta_destino_id`, FK nullable `corte_caja_origen_id`, FK nullable `corte_caja_destino_id` | Regla `CHECK`: origen es `cuenta_origen_id` XOR `corte_caja_origen_id`, destino es `cuenta_destino_id` XOR `corte_caja_destino_id`, y origen <> destino |

---

## 4. Índices recomendados

- `usuarios(email)` UNIQUE · `usuarios(empresa_id, sucursal_id)`
- `existencias(sucursal_id, material_id)` UNIQUE
- `categorias(empresa_id, tipo, nombre)` UNIQUE
- `mesas(sucursal_id, numero)` UNIQUE
- `ordenes(sucursal_id, estado, created_at)`
- `ventas(corte_caja_id, fecha_venta)` · `ventas(sucursal_id, fecha_venta)`
- `cortes_caja(caja_id, fecha_cierre)` (búsqueda rápida del corte abierto)
- `movimientos(empresa_id, created_at)`

---

## 5. Reglas de persistencia para agentes

1. Persistencia vía entidades + `JpaRepository` / `JpaSpecificationExecutor` en `domain/<contexto>/`.
2. Controllers y clientes **nunca** reciben entidades JPA crudas: siempre DTO + mapper.
3. Toda entidad debe declarar `@Id`, `@NoArgsConstructor`, `@Enumerated(EnumType.STRING)` en enums y `BigDecimal` para dinero.
4. Nunca colocar `CascadeType.ALL` en relaciones `@ManyToOne`.
5. Todo cambio de modelo requiere actualizar este documento y [er-model.wsd](./er-model.wsd).
6. Batch JDBC activo (`hibernate.jdbc.batch_size=25`); respetarlo en cargas masivas.

## 6. Variables de entorno de BD

| Variable | Uso |
|----------|-----|
| `DB_URL` | JDBC URL PostgreSQL |
| `DB_USER_NAME` | Usuario PostgreSQL |
| `DB_PASSWORD` | Contraseña PostgreSQL |
