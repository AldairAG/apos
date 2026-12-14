# Comando: `desarrollo-backend`

**Invocación:** `desarrollo backend …`, `comando backend …`, `/desarrollo-backend …`  
**Alcance:** API Spring Boot + dominio + aplicación.  
**No hacer:** pantallas React Native (salvo que el usuario diga fullstack).

## Lecturas previas

- [backend.md](../../architecture/backend.md)
- [schema.md](../../database/schema.md)
- [er-model.wsd](../../database/er-model.wsd)

## Orden de implementación (obligatorio)

```text
1. Domain          → entity, enums, repository, service (en domain/<contexto>/)
2. Persistencia    → validar @Id, @NoArgsConstructor, FKs, índices, BigDecimal, EnumType.STRING
3. Application     → DTO + Mapper + UseCase | Query (en aplication/<contexto>/)
4. Presentation    → Controller @RestController
5. Security        → whitelist en SecurityConfig si es público + @PreAuthorize por Rol si aplica
6. Errores         → AppError + AppException
7. Docs & Frontend → actualizar schema.md / er-model.wsd y avisar o alinear DTOs TS si cambió el contrato
```

## Contextos disponibles

- `domain/identidad/` (`empresa`, `sucursal`, `usuario`, `auth`)
- `domain/sistema/` (`categoria`, `config`)
- `domain/inventario/` (`materiales`, `existencia`)
- `domain/catalogo/` (`producto`, `receta`, `ingrediente`, `modificador`)
- `domain/pos/` (`mesa`, `orden`, `detalle_orden`, `detalle_extra`, `venta`)
- `domain/financiero/` (`cuenta`, `caja`, `corte_caja`, `movimiento`, `ingreso`, `gasto`, `transferencia`)

## Reglas duras

- Controllers: parseo/validación → useCase/query → `ApiResponseWrapper`
- No devolver entidades JPA al cliente
- Paquete raíz: `com.api.apos`; paquete de aplicación: `com.api.apos.aplication`
- Prefijo API: `/api`
- Roles: `ADMINISTRADOR`, `GERENTE`, `MESERO`, `COCINA`, `SIN_ROL`

## Verificación

```bash
cd backend && ./mvnw spring-boot:run
# ejercitar endpoints con envelope { success, data, message, codeError }
```

## Salida

- Endpoints añadidos/cambiados
- Archivos por capa
- Cambios de esquema (si los hay)
- Cómo probar (método, path, body ejemplo)
