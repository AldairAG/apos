export type EstadoStock = "STOCK_COMPLETO" | "STOCK_BAJO" | "SIN_STOCK";

export type TipoMovimientoInventario = "ENTRADA" | "SALIDA";

export type ConceptoMovimientoInventario =
  | "COMPRA"
  | "VENTA"
  | "AJUSTE"
  | "MERMA"
  | "CONSUMO_PERSONAL"
  | "PRODUCCION";

export type TipoMaterial =
  | "MATERIA_PRIMA"
  | "ELABORADO"
  | "INSUMO"
  | "EMPAQUE"
  | "OTRO"
  | string;

export interface ExistenciaDto {
  id: number;
  cantidadDisponible: number;
  existenciaMinima: number;
  estadoStock: EstadoStock;
  updatedAt?: string | null;
  sucursalId: number;
  materialId: number;
  materialNombre: string;
  materialMarca?: string | null;
  unidadMedida?: string | null;
  tipoMaterial?: TipoMaterial | null;
  // Alias de compatibilidad para pantallas heredadas (ej. CrearCompraScreen)
  cantidadActual: number;
  material: {
    id: number;
    nombre: string;
    unidad?: string | null;
  };
}

export interface MovimientoInventarioDto {
  id: number;
  sucursalId: number;
  materialId: number;
  materialNombre: string;
  unidadMedida?: string | null;
  tipoMovimiento: TipoMovimientoInventario;
  concepto: ConceptoMovimientoInventario;
  cantidad: number;
  stockAnterior: number;
  stockResultante: number;
  nota?: string | null;
  fecha: string;
}

export interface MaterialCatalogoDto {
  id: number;
  nombre: string;
  marca?: string | null;
  proveedor?: string | null;
  unidadMedida?: string | null;
  tipoMaterial?: TipoMaterial | null;
  empresaId: number;
}

export interface CreateExistenciaRequest {
  sucursalId: number;
  materialId: number;
  cantidadDisponible: number;
  existenciaMinima: number;
}

export interface AjustarExistenciaRequest {
  tipoMovimiento: TipoMovimientoInventario;
  concepto: ConceptoMovimientoInventario;
  cantidad: number;
  nota?: string;
}

export interface UpdateExistenciaMinimaRequest {
  existenciaMinima: number;
}
