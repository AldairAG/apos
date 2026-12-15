import type { CuentaDto } from '@/features/cuenta/domain/types/cuenta.types';
import type { SucursalDto } from '@/features/identidad/sucursal/domain/types/sucursal.types';

export interface EmpresaDto {
  id?: number;
  nombre: string;
  codigo?: string;
  imgUrl?: string;
  cuentas: CuentaDto[];
  sucursales?: SucursalDto[];
}

export interface CrearEmpresaRequest {
  nombre: string;
}

export interface UnirseEmpresaRequest {
  codigo: string;
}

export const EMPRESA_BASE_PATH = '/empresas';
