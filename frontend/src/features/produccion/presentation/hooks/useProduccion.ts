import { useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "@/store";
import {
  fetchExistenciasBySucursal,
  fetchMovimientosBySucursal,
} from "@/features/inventario/store/inventario.slice";
import type { EjecutarProduccionRequest } from "../../domain/types/produccion.types";
import {
  clearProduccionError,
  ejecutarProduccionThunk,
  fetchHistorialProduccion,
  fetchRecetasProducibles,
} from "../../store/produccion.slice";

export const useProduccion = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { recetas, historial, loadingRecetas, loadingHistorial, submitting, error } =
    useSelector((state: RootState) => state.produccion);

  const cargarRecetas = useCallback(
    async (sucursalId: number) => {
      return dispatch(fetchRecetasProducibles(sucursalId)).unwrap();
    },
    [dispatch]
  );

  const cargarHistorial = useCallback(
    async (sucursalId: number) => {
      return dispatch(fetchHistorialProduccion(sucursalId)).unwrap();
    },
    [dispatch]
  );

  const ejecutarProduccion = useCallback(
    async (sucursalId: number, recetaId: number, payload: EjecutarProduccionRequest) => {
      const registro = await dispatch(
        ejecutarProduccionThunk({ sucursalId, recetaId, payload })
      ).unwrap();
      // Sincroniza recetas producibles y el inventario de la sucursal
      await Promise.all([
        dispatch(fetchRecetasProducibles(sucursalId)),
        dispatch(fetchExistenciasBySucursal(sucursalId)),
        dispatch(fetchMovimientosBySucursal(sucursalId)),
      ]);
      return registro;
    },
    [dispatch]
  );

  const limpiarError = useCallback(() => {
    dispatch(clearProduccionError());
  }, [dispatch]);

  return {
    recetas,
    historial,
    loadingRecetas,
    loadingHistorial,
    submitting,
    error,
    cargarRecetas,
    cargarHistorial,
    ejecutarProduccion,
    limpiarError,
  };
};
