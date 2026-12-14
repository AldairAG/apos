import { AppDispatch, RootState } from '@/store';
import { useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { obtenerUsuarioActualThunk } from '../../application/query/obtenerUsuarioActual.thunk';
import { desactivarUsuarioActualThunk } from '../../application/usecase/desactivarUsuarioActual.thunk';
import type { UsuarioDto } from '../../domain/types/usuario.types';
import { clearUsuario, setUsuario } from '../../store/usuario.slice';

export const useUsuario = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { usuario, loading, error } = useSelector(
    (state: RootState) => state.usuario
  );

  const handleSetUsuario = useCallback(
    (nextUsuario: UsuarioDto) => {
      dispatch(setUsuario(nextUsuario));
    },
    [dispatch]
  );

  const handleClearUsuario = useCallback(() => {
    dispatch(clearUsuario());
  }, [dispatch]);

  const obtenerUsuarioActual = useCallback(async () => {
    return await dispatch(obtenerUsuarioActualThunk()).unwrap();
  }, [dispatch]);

  const desactivarUsuarioActual = useCallback(async () => {
    await dispatch(desactivarUsuarioActualThunk()).unwrap();
  }, [dispatch]);

  return {
    usuario,
    loading,
    error,
    setUsuario: handleSetUsuario,
    clearUsuario: handleClearUsuario,
    obtenerUsuarioActual,
    desactivarUsuarioActual,
  };
};
