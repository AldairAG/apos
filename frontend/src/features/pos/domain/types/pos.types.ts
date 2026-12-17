export type EstadoOrden =
  | "PENDIENTE"
  | "EN_PREPARACION"
  | "LISTA"
  | "ENTREGADA"
  | "CANCELADA"
  | "COBRADA";

export type TipoOrden = "EN_MESA" | "PARA_LLEVAR" | "DELIVERY" | "RECOGER";

export type EstadoMesa = "LIBRE" | "OCUPADA" | "RESERVADA";

export type EstadoPago = "PENDIENTE" | "PAGADO" | "CANCELADO" | "DEVUELTO";

export type MetodoPago =
  | "EFECTIVO"
  | "DIGITAL"
  | "TARJETA_DEBITO"
  | "TARJETA_CREDITO"
  | "TRANSFERENCIA_BANCARIA"
  | "MIXTO"
  | "GRATIS";

export const TIPO_ORDEN_LABELS: Record<TipoOrden, string> = {
  EN_MESA: "En mesa",
  PARA_LLEVAR: "Para llevar",
  RECOGER: "Para recoger",
  DELIVERY: "A domicilio",
};

export const ESTADO_ORDEN_LABELS: Record<EstadoOrden, string> = {
  PENDIENTE: "Pendiente",
  EN_PREPARACION: "En preparación",
  LISTA: "Lista",
  ENTREGADA: "Entregada",
  CANCELADA: "Cancelada",
  COBRADA: "Cobrada",
};

export interface OpcionPosDto {
  id: number;
  nombre: string;
  precio: number;
  maximo?: number | null;
}

export interface ModificadorPosDto {
  id: number;
  nombre: string;
  opciones: OpcionPosDto[];
}

export interface ProductoPosDto {
  id: number;
  nombre: string;
  precio: number;
  disponible: boolean;
  categoriaId?: number | null;
  categoriaNombre: string;
  modificadores: ModificadorPosDto[];
}

export interface CatalogoPosCategoriaDto {
  categoriaId?: number | null;
  categoria: string;
  productos: ProductoPosDto[];
}

export interface MesaPosDto {
  id: number;
  sucursalId: number;
  numero: number;
  nombre: string;
  estado: EstadoMesa;
  ordenActualId?: number | null;
  ordenActualEstado?: EstadoOrden | null;
  ordenActualTotal?: number | null;
}

export interface DetalleExtraDto {
  id: number;
  opcionId: number;
  opcionNombre: string;
  cantidad: number;
  precioUnitario: number;
  subtotal: number;
}

export interface DetalleOrdenDto {
  id: number;
  productoId: number;
  productoNombre: string;
  cantidad: number;
  precioUnitario: number;
  subtotal: number;
  notas?: string | null;
  extras: DetalleExtraDto[];
}

export interface OrdenDto {
  id: number;
  sucursalId: number;
  mesaId?: number | null;
  mesaNombre?: string | null;
  usuarioId: number;
  ventaId?: number | null;
  tipo: TipoOrden;
  estado: EstadoOrden;
  subtotal: number;
  descuento?: number | null;
  total: number;
  createdAt?: string | null;
  updatedAt?: string | null;
  detalles: DetalleOrdenDto[];
}

export interface DetalleExtraRequest {
  opcionId: number;
  cantidad: number;
}

export interface DetalleOrdenRequest {
  productoId: number;
  cantidad: number;
  notas?: string;
  extras?: DetalleExtraRequest[];
}

export interface CreateOrdenRequest {
  sucursalId: number;
  mesaId?: number | null;
  tipo: TipoOrden;
  descuento?: number;
  detalles: DetalleOrdenRequest[];
}

export interface UpdateOrdenRequest {
  mesaId?: number | null;
  tipo: TipoOrden;
  descuento?: number;
  detalles: DetalleOrdenRequest[];
}

export interface CobrarOrdenRequest {
  cajaId: number;
  cuentaId?: number | null;
  descuento?: number;
  impuestos?: number;
}

export interface VentaDto {
  id: number;
  ordenId: number;
  sucursalId: number;
  corteCajaId: number;
  usuarioId: number;
  subtotal: number;
  descuento?: number | null;
  impuestos?: number | null;
  total: number;
  estadoPago: EstadoPago;
  fechaVenta: string;
}
