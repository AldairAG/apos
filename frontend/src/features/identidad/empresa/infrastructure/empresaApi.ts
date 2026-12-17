import { api } from '@/api/apiBase';
import type { ApiResponse } from '@/api/apiTypes';
import {
  EMPRESA_BASE_PATH,
  type CrearEmpresaRequest,
  type EmpresaDto,
  type UnirseEmpresaRequest,
} from '../domain/types/empresa.types';

export const empresaApi = {
  crear: (payload: CrearEmpresaRequest): Promise<ApiResponse<EmpresaDto>> =>
    api.post<EmpresaDto>(`${EMPRESA_BASE_PATH}`, payload),

  unirse: (payload: UnirseEmpresaRequest): Promise<ApiResponse<EmpresaDto>> =>
    api.post<EmpresaDto>(`${EMPRESA_BASE_PATH}/unirse`, payload),

  desactivarActual: (): Promise<ApiResponse<void>> =>
    api.delete<void>(`${EMPRESA_BASE_PATH}/actual`),
};
