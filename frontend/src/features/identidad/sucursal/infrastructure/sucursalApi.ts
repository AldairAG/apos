import { api } from '@/api/apiBase';
import type { ApiResponse } from '@/api/apiTypes';
import {
  SUCURSAL_BASE_PATH,
  type CrearSucursalRequest,
  type SucursalDto,
} from '../domain/types/sucursal.types';

export const sucursalApi = {
  findByEmpresa: (): Promise<ApiResponse<SucursalDto[]>> =>
    api.get<SucursalDto[]>(SUCURSAL_BASE_PATH),

  crear: (payload: CrearSucursalRequest): Promise<ApiResponse<SucursalDto>> =>
    api.post<SucursalDto>(SUCURSAL_BASE_PATH, payload),

  desactivar: (sucursalId: number): Promise<ApiResponse<void>> =>
    api.delete<void>(`${SUCURSAL_BASE_PATH}/${sucursalId}`),
};
