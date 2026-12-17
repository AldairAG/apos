import { useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "@/store";
import type {
  AjustarExistenciaRequest,
  CreateExistenciaRequest,
  UpdateExistenciaMinimaRequest,
} from "../../domain/types/inventario.types";
import {
  ajustarExistenciaThunk,
  clearInventarioError,
  createExistenciaThunk,
  fetchExistenciasBySucursal,
  fetchMaterialesCatalogo,
  fetchMovimientosBySucursal,
  updateExistenciaMinimaThunk,
} from "../../store/inventario.slice";

export const useInventario = () => {
  const dispatch = useDispatch<AppDispatch>();
  const {
    existencias,
    movimientos,
    materialesCatalogo,
    loading,
    loadingMovimientos,
    saving,
    error,
  } = useSelector((state: RootState) => state.inventario);

  const cargarInventario = useCallback(
    async (sucursalId: number, _page?: number, _size?: number) => {
      return dispatch(fetchExistenciasBySucursal(sucursalId)).unwrap();
    },
    [dispatch]
  );

  const cargarMovimientos = useCallback(
    async (sucursalId: number) => {
      return dispatch(fetchMovimientosBySucursal(sucursalId)).unwrap();
    },
    [dispatch]
  );

  const cargarCatalogoMateriales = useCallback(
    async (empresaId: number) => {
      return dispatch(fetchMaterialesCatalogo(empresaId)).unwrap();
    },
    [dispatch]
  );

  const crearExistencia = useCallback(
    async (payload: CreateExistenciaRequest) => {
      return dispatch(createExistenciaThunk(payload)).unwrap();
    },
    [dispatch]
  );

  const ajustarExistencia = useCallback(
    async (id: number, sucursalId: number, payload: AjustarExistenciaRequest) => {
      const updated = await dispatch(ajustarExistenciaThunk({ id, payload })).unwrap();
      dispatch(fetchMovimientosBySucursal(sucursalId));
      return updated;
    },
    [dispatch]
  );

  const actualizarExistenciaMinima = useCallback(
    async (id: number, payload: UpdateExistenciaMinimaRequest) => {
      return dispatch(updateExistenciaMinimaThunk({ id, payload })).unwrap();
    },
    [dispatch]
  );

  const limpiarError = useCallback(() => {
    dispatch(clearInventarioError());
  }, [dispatch]);

  return {
    existencias,
    movimientos,
    materialesCatalogo,
    loading,
    loadingMovimientos,
    saving,
    error,
    cargarInventario,
    cargarMovimientos,
    cargarCatalogoMateriales,
    crearExistencia,
    ajustarExistencia,
    actualizarExistenciaMinima,
    limpiarError,
  };
};
