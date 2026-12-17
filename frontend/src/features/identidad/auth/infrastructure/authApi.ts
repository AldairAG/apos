import { api } from '@/api/apiBase';
import type { ApiResponse } from '@/api/apiTypes';
import {
  AUTH_BASE_PATH,
  type AuthResponse,
  type LoginRequest,
  type RegistroRequest,
} from '../domain/types/auth.types';

export const authApi = {
  login: (payload: LoginRequest): Promise<ApiResponse<AuthResponse>> =>
    api.post<AuthResponse>(`${AUTH_BASE_PATH}/login`, payload),

  registro: (payload: RegistroRequest): Promise<ApiResponse<AuthResponse>> =>
    api.post<AuthResponse>(`${AUTH_BASE_PATH}/registro`, payload),
};
