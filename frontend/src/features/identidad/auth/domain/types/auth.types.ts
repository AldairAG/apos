import { Rol } from '@/routes/routes';

export { Rol };

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegistroRequest {
  email: string;
  password: string;
  nombre?: string;
  apellido?: string;
  telefono?: string;
  lada?: string;
  sucursalId?: number;
  rol?: Rol;
}

export interface AuthResponse {
  token: string;
  type: string;
  id: number;
  email: string;
  nombre?: string;
  apellido?: string;
  rol?: Rol | string;
  sucursalId?: number | null;
}

export interface JwtPayload {
  sub: string;
  rol?: string;
  exp: number;
  iat: number;
}

export const AUTH_BASE_PATH = '/usuarios/auth';
