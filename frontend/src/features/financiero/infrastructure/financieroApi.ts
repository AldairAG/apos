import { api } from '@/api/apiBase';
import type { ApiResponse } from '@/api/apiTypes';
import type {
  CuentaDto,
  EgresoDto,
  IngresoDto,
  RegistrarEgresoRequest,
  RegistrarIngresoRequest,
  RegistrarTransferenciaRequest,
  SaveCuentaRequest,
  TransferenciaDto,
} from '../domain/types/financiero.types';

export const financieroApi = {
  // Cuentas
  listCuentasByEmpresa: (empresaId: number): Promise<ApiResponse<CuentaDto[]>> =>
    api.get<CuentaDto[]>(`/cuentas/empresa/${empresaId}`),

  getCuentaById: (id: number): Promise<ApiResponse<CuentaDto>> =>
    api.get<CuentaDto>(`/cuentas/${id}`),

  createCuenta: (dto: SaveCuentaRequest): Promise<ApiResponse<CuentaDto>> =>
    api.post<CuentaDto>('/cuentas', dto),

  updateCuenta: (
    id: number,
    dto: SaveCuentaRequest
  ): Promise<ApiResponse<CuentaDto>> => api.put<CuentaDto>(`/cuentas/${id}`, dto),

  deleteCuenta: (id: number): Promise<ApiResponse<void>> =>
    api.delete<void>(`/cuentas/${id}`),

  // Egresos
  listEgresosByCuenta: (cuentaId: number): Promise<ApiResponse<EgresoDto[]>> =>
    api.get<EgresoDto[]>(`/egresos/cuenta/${cuentaId}`),

  listEgresosByCorte: (corteCajaId: number): Promise<ApiResponse<EgresoDto[]>> =>
    api.get<EgresoDto[]>(`/egresos/corte/${corteCajaId}`),

  registrarEgreso: (
    request: RegistrarEgresoRequest
  ): Promise<ApiResponse<EgresoDto>> => api.post<EgresoDto>('/egresos', request),

  // Ingresos
  listIngresosByCuenta: (cuentaId: number): Promise<ApiResponse<IngresoDto[]>> =>
    api.get<IngresoDto[]>(`/ingresos/cuenta/${cuentaId}`),

  listIngresosByCorte: (corteCajaId: number): Promise<ApiResponse<IngresoDto[]>> =>
    api.get<IngresoDto[]>(`/ingresos/corte/${corteCajaId}`),

  registrarIngreso: (
    request: RegistrarIngresoRequest
  ): Promise<ApiResponse<IngresoDto>> =>
    api.post<IngresoDto>('/ingresos', request),

  // Transferencias
  listTransferenciasByCuenta: (
    cuentaId: number
  ): Promise<ApiResponse<TransferenciaDto[]>> =>
    api.get<TransferenciaDto[]>(`/transferencias/cuenta/${cuentaId}`),

  registrarTransferencia: (
    request: RegistrarTransferenciaRequest
  ): Promise<ApiResponse<TransferenciaDto>> =>
    api.post<TransferenciaDto>('/transferencias', request),
};
