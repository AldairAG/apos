import { apiBase } from '@/api/apiBase';
import { AppDispatch, persistor, RootState } from '@/store';
import { useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { loginThunk } from '../../application/usecase/login.thunk';
import { registroThunk } from '../../application/usecase/registro.thunk';
import type { LoginRequest, RegistroRequest } from '../../domain/types/auth.types';
import { obtenerRutaSegunRol } from '../../infrastructure/auth.helpers';
import { clearAuthError, logout as logoutAction } from '../../store/auth.slice';

export const useAuth = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { token, id, loading, error, isAuthenticated } = useSelector(
    (state: RootState) => state.auth
  );

  const login = useCallback(
    async (credentials: LoginRequest) => {
      const result = await dispatch(loginThunk(credentials));
      if (loginThunk.fulfilled.match(result)) {
        const ruta = obtenerRutaSegunRol(result.payload.data.token);
        return { success: true as const, data: result.payload, ruta };
      }
      return {
        success: false as const,
        error: (result.payload as string) || 'Error al iniciar sesión',
      };
    },
    [dispatch]
  );

  const registro = useCallback(
    async (data: RegistroRequest) => {
      const result = await dispatch(registroThunk(data));
      if (registroThunk.fulfilled.match(result)) {
        const ruta = obtenerRutaSegunRol(result.payload.data.token);
        return { success: true as const, data: result.payload, ruta };
      }
      return {
        success: false as const,
        error: (result.payload as string) || 'Error en el registro',
      };
    },
    [dispatch]
  );

  const verificarInicioSesion = useCallback(() => {
    return !!token;
  }, [token]);

  const logout = useCallback(async () => {
    await apiBase.clearAuthToken();
    dispatch(logoutAction());
    await persistor.purge();
  }, [dispatch]);

  const clearError = useCallback(() => {
    dispatch(clearAuthError());
  }, [dispatch]);

  return {
    token,
    id,
    loading,
    error,
    isAuthenticated,
    login,
    registro,
    logout,
    clearError,
    verificarInicioSesion,
  };
};
