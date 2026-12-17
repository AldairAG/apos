export interface SucursalDto {
  id?: number;
  nombre: string;
  empresaId?: number;
}

export interface CrearSucursalRequest {
  nombre: string;
  empresaId?: number;
}

export const SUCURSAL_BASE_PATH = '/sucursales';
