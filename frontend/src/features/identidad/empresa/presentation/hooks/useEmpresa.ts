import { AppDispatch } from '@/store';
import { useCallback } from 'react';
import { useDispatch } from 'react-redux';
import { crearEmpresaThunk } from '../../application/usecase/crearEmpresa.thunk';
import { desactivarEmpresaActualThunk } from '../../application/usecase/desactivarEmpresaActual.thunk';
import type { CrearEmpresaRequest } from '../../domain/types/empresa.types';

export const useEmpresa = () => {
  const dispatch = useDispatch<AppDispatch>();

  const crearEmpresa = useCallback(
    async (empresa: CrearEmpresaRequest) => {
      const result = await dispatch(crearEmpresaThunk(empresa));
      if (crearEmpresaThunk.fulfilled.match(result)) {
        return { success: true as const, data: result.payload.data };
      }
      return {
        success: false as const,
        error:
          (result.payload as string) || 'No se pudo registrar la empresa.',
      };
    },
    [dispatch]
  );

  const desactivarEmpresaActual = useCallback(async () => {
    await dispatch(desactivarEmpresaActualThunk()).unwrap();
  }, [dispatch]);

  return {
    crearEmpresa,
    desactivarEmpresaActual,
  };
};
