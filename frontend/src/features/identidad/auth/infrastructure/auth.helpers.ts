import { obtenerRutaInicialPorRol } from '@/routes/routes';
import { jwtDecode } from 'jwt-decode';
import type { JwtPayload } from '../domain/types/auth.types';

export const obtenerRolDesdeToken = (token: string): string | null => {
  if (!token) return null;

  try {
    const decoded = jwtDecode<JwtPayload>(token);
    return decoded.rol || null;
  } catch {
    return null;
  }
};

export const obtenerRutaSegunRol = (token: string): string => {
  const rol = obtenerRolDesdeToken(token);
  return obtenerRutaInicialPorRol(rol);
};
