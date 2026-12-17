import { AppDispatch, RootState } from '@/store';
import { useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { findSucursalesByEmpresaThunk } from '../../application/query/findSucursalesByEmpresa.thunk';
import { crearSucursalThunk } from '../../application/usecase/crearSucursal.thunk';
import { desactivarSucursalThunk } from '../../application/usecase/desactivarSucursal.thunk';
import type { CrearSucursalRequest } from '../../domain/types/sucursal.types';
import { seleccionarSucursal } from '../../store/sucursal.slice';
import { useUsuario } from '@/features/identidad/usuario/presentation/hooks/useUsuario';

export const useSucursal = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { sucursales, sucursalSeleccionadaId, loading, error } = useSelector(
    (state: RootState) => state.sucursal
  );
  const { usuario } = useUsuario();
  const sucursalActual =
    sucursales.find((s) => s.id === sucursalSeleccionadaId) ?? null;

  const cambiarSucursal = useCallback(
    (id: number) => {
      dispatch(seleccionarSucursal(id));
    },
    [dispatch]
  );

  const crearSucursal = useCallback(
    async (sucursal: CrearSucursalRequest) => {
      const empresaId = sucursal.empresaId ?? usuario?.empresa?.id;
      const result = await dispatch(
        crearSucursalThunk({ ...sucursal, empresaId })
      );
      if (crearSucursalThunk.fulfilled.match(result)) {
        return { success: true as const, data: result.payload.data };
      }
      return {
        success: false as const,
        error: (result.payload as string) || 'Error al crear la sucursal',
      };
    },
    [dispatch, usuario?.empresa?.id]
  );

  const findSucursalesByEmpresa = useCallback(() => {
    dispatch(findSucursalesByEmpresaThunk());
  }, [dispatch]);

  const desactivarSucursal = useCallback(
    async (id: number) => {
      await dispatch(desactivarSucursalThunk(id)).unwrap();
    },
    [dispatch]
  );

  return {
    sucursales,
    sucursalActual,
    sucursalSeleccionadaId,
    loading,
    error,
    cambiarSucursal,
    crearSucursal,
    findSucursalesByEmpresa,
    desactivarSucursal,
  };
};
