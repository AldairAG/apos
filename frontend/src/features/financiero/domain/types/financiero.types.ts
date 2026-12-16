export enum TipoCuenta {
  FISICA = 'FISICA',
  DIGITAL = 'DIGITAL',
  DEUDA = 'DEUDA',
}

export enum TipoEgreso {
  GASTO = 'GASTO',
  COMPRA = 'COMPRA',
  SALIDA = 'SALIDA',
  TRANSFERENCIA = 'TRANSFERENCIA',
}

export enum TipoIngreso {
  ENTRADA = 'ENTRADA',
  VENTA = 'VENTA',
}

export interface CuentaDto {
  id: number;
  nombre: string;
  tipo: TipoCuenta;
  saldo: number;
  cuentaDestino?: boolean | null;
  empresaId: number;
}

export interface SaveCuentaRequest {
  nombre: string;
  tipo: TipoCuenta;
  saldo?: number;
  cuentaDestino?: boolean;
  empresaId: number;
}

export interface EgresoDto {
  id: number;
  tipoEgreso: TipoEgreso;
  materialId?: number | null;
  categoriaId?: number | null;
  monto: number;
  corteCajaId?: number | null;
  cuentaId?: number | null;
  createdAt?: string | null;
}

export interface RegistrarEgresoRequest {
  tipoEgreso: TipoEgreso;
  monto: number;
  materialId?: number | null;
  categoriaId?: number | null;
  cajaId?: number | null;
  cuentaId?: number | null;
}

export interface IngresoDto {
  id: number;
  tipoIngreso: TipoIngreso;
  ventaId?: number | null;
  monto: number;
  corteCajaId?: number | null;
  cuentaId?: number | null;
  createdAt?: string | null;
}

export interface RegistrarIngresoRequest {
  tipoIngreso: TipoIngreso;
  monto: number;
  ventaId?: number | null;
  cajaId?: number | null;
  cuentaId?: number | null;
}

export interface TransferenciaDto {
  id: number;
  monto: number;
  cuentaOrigenId?: number | null;
  cuentaDestinoId: number;
  corteCajaOrigenId?: number | null;
  createdAt?: string | null;
}

export interface RegistrarTransferenciaRequest {
  monto: number;
  cuentaOrigenId?: number | null;
  cajaOrigenId?: number | null;
  cuentaDestinoId: number;
}

export type TipoMovimientoRapido = 'GASTO' | 'INGRESO' | 'TRANSFERENCIA';

export type FiltroFeedFinanciero = 'TODOS' | 'INGRESOS' | 'GASTOS' | 'TRANSFERENCIAS';

export interface MovimientoFinancieroItem {
  key: string;
  id: number;
  clase: TipoMovimientoRapido;
  subtipo: string;
  monto: number;
  cuentaId?: number | null;
  cuentaOrigenId?: number | null;
  cuentaDestinoId?: number | null;
  createdAt?: string | null;
}

export const TIPO_CUENTA_META: Record<
  TipoCuenta,
  { label: string; shortLabel: string; icon: 'cash-outline' | 'card-outline' | 'alert-circle-outline' }
> = {
  [TipoCuenta.FISICA]: {
    label: 'Efectivo / Física',
    shortLabel: 'Física',
    icon: 'cash-outline',
  },
  [TipoCuenta.DIGITAL]: {
    label: 'Banco / Digital',
    shortLabel: 'Digital',
    icon: 'card-outline',
  },
  [TipoCuenta.DEUDA]: {
    label: 'Deuda / Crédito',
    shortLabel: 'Deuda',
    icon: 'alert-circle-outline',
  },
};

export const TIPO_EGRESO_LABELS: Record<TipoEgreso, string> = {
  [TipoEgreso.GASTO]: 'Gasto',
  [TipoEgreso.COMPRA]: 'Compra',
  [TipoEgreso.SALIDA]: 'Salida',
  [TipoEgreso.TRANSFERENCIA]: 'Transferencia',
};

export const TIPO_INGRESO_LABELS: Record<TipoIngreso, string> = {
  [TipoIngreso.ENTRADA]: 'Entrada',
  [TipoIngreso.VENTA]: 'Venta',
};
