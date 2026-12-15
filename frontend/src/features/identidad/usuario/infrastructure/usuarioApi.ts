import { api } from '@/api/apiBase';
import type { ApiResponse } from '@/api/apiTypes';
import {
  USUARIO_BASE_PATH,
  type UsuarioDto,
} from '../domain/types/usuario.types';

export const usuarioApi = {
  obtenerActual: (): Promise<ApiResponse<UsuarioDto>> =>
    api.get<UsuarioDto>(`${USUARIO_BASE_PATH}/actual`),

  desactivarActual: (): Promise<ApiResponse<void>> =>
    api.delete<void>(`${USUARIO_BASE_PATH}/actual`),
};
