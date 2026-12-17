import { findCajasBySucursalIdThunk } from "@/features/caja/aplication/query/FindCajasBySucursalId.thunk";
import { findCorteCajaByCajaIdThunk } from "@/features/caja/aplication/query/FindCorteCajaByCajaId.thunk";
import { EstadoCaja } from "@/features/caja/enum/Caja.Enums";
import { seleccionarCaja } from "@/features/caja/store/CajaSlice";
import { cargarCuentasEmpresaThunk } from "@/features/financiero/store/financiero.slice";
import type { AppDispatch, RootState } from "@/store";
import { useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import type {
  CobrarOrdenRequest,
  CreateOrdenRequest,
  EstadoOrden,
  UpdateOrdenRequest,
} from "../../domain/types/pos.types";
import {
  avanzarEstadoOrdenPosThunk,
  cancelarOrdenPosThunk,
  cobrarOrdenPosThunk,
  createOrdenPosThunk,
  fetchCatalogoPosThunk,
  fetchMesasPosThunk,
  fetchOrdenesPosThunk,
  fetchVentasPosThunk,
  limpiarErrorPos,
  updateOrdenPosThunk,
} from "../../store/pos.slice";

export const usePos = () => {
  const dispatch = useDispatch<AppDispatch>();
  const pos = useSelector((state: RootState) => state.pos);
  const sucursalId = useSelector(
    (state: RootState) => state.sucursal.sucursalSeleccionadaId
  );
  const empresaId = useSelector(
    (state: RootState) =>
      state.usuario.usuario?.empresa?.id ??
      state.sucursal.sucursales.find((s) => s.id === sucursalId)?.empresaId ??
      null
  );

  const {
    cajas,
    cajaSeleccionadaId,
    corteCaja,
    loading: cajaLoading,
    error: cajaError,
  } = useSelector((state: RootState) => state.caja);

  const cuentas = useSelector((state: RootState) => state.financiero.cuentas);

  const cajasAbiertas = cajas.filter(
    (caja) => caja.estadoCaja === EstadoCaja.ABIERTA
  );

  const cajaAbierta =
    cajasAbiertas.find((caja) => caja.id === cajaSeleccionadaId) ??
    cajasAbiertas[0] ??
    null;

  const cargarCatalogo = useCallback(
    (id?: number) => {
      const target = id ?? empresaId;
      if (!target) return Promise.resolve();
      return dispatch(fetchCatalogoPosThunk(target));
    },
    [dispatch, empresaId]
  );

  const cargarMesas = useCallback(
    (id: number) => dispatch(fetchMesasPosThunk(id)),
    [dispatch]
  );

  const cargarOrdenes = useCallback(
    (id: number, estado?: EstadoOrden) =>
      dispatch(fetchOrdenesPosThunk({ sucursalId: id, estado })),
    [dispatch]
  );

  const cargarVentas = useCallback(
    (id: number) => dispatch(fetchVentasPosThunk(id)),
    [dispatch]
  );

  const cargarCuentas = useCallback(
    (id?: number) => {
      const target = id ?? empresaId;
      if (!target) return Promise.resolve();
      return dispatch(cargarCuentasEmpresaThunk(target));
    },
    [dispatch, empresaId]
  );

  const cargarContextoCaja = useCallback(
    async (id: number) => {
      try {
        const respuestaCajas = await dispatch(
          findCajasBySucursalIdThunk(id)
        ).unwrap();
        const abierta = respuestaCajas.data.find(
          (caja) => caja.estadoCaja === EstadoCaja.ABIERTA
        );
        if (!abierta) return false;
        dispatch(seleccionarCaja(abierta.id));
        await dispatch(findCorteCajaByCajaIdThunk(abierta.id)).unwrap();
        return true;
      } catch {
        return false;
      }
    },
    [dispatch]
  );

  const cargarTodoPos = useCallback(
    async (id: number) => {
      await Promise.all([
        cargarCatalogo(),
        cargarMesas(id),
        cargarOrdenes(id),
        cargarVentas(id),
        cargarCuentas(),
        cargarContextoCaja(id),
      ]);
    },
    [
      cargarCatalogo,
      cargarMesas,
      cargarOrdenes,
      cargarVentas,
      cargarCuentas,
      cargarContextoCaja,
    ]
  );

  const crearOrden = useCallback(
    async (request: CreateOrdenRequest) => {
      const result = await dispatch(createOrdenPosThunk(request)).unwrap();
      if (sucursalId) {
        dispatch(fetchMesasPosThunk(sucursalId));
      }
      return result;
    },
    [dispatch, sucursalId]
  );

  const actualizarOrden = useCallback(
    async (ordenId: number, request: UpdateOrdenRequest) => {
      const result = await dispatch(
        updateOrdenPosThunk({ ordenId, request })
      ).unwrap();
      if (sucursalId) {
        dispatch(fetchMesasPosThunk(sucursalId));
      }
      return result;
    },
    [dispatch, sucursalId]
  );

  const avanzarEstadoOrden = useCallback(
    async (ordenId: number) => {
      const result = await dispatch(
        avanzarEstadoOrdenPosThunk(ordenId)
      ).unwrap();
      if (sucursalId) {
        dispatch(fetchMesasPosThunk(sucursalId));
      }
      return result;
    },
    [dispatch, sucursalId]
  );

  const cancelarOrden = useCallback(
    async (ordenId: number) => {
      const result = await dispatch(cancelarOrdenPosThunk(ordenId)).unwrap();
      if (sucursalId) {
        dispatch(fetchMesasPosThunk(sucursalId));
      }
      return result;
    },
    [dispatch, sucursalId]
  );

  const cobrarOrden = useCallback(
    async (ordenId: number, request: CobrarOrdenRequest) => {
      const result = await dispatch(
        cobrarOrdenPosThunk({ ordenId, request })
      ).unwrap();
      if (sucursalId) {
        dispatch(fetchMesasPosThunk(sucursalId));
        dispatch(fetchVentasPosThunk(sucursalId));
        cargarContextoCaja(sucursalId);
      }
      return result;
    },
    [dispatch, sucursalId, cargarContextoCaja]
  );

  return {
    ...pos,
    sucursalId,
    empresaId,
    cajas,
    cajasAbiertas,
    cajaAbierta,
    cajaSeleccionadaId,
    corteCaja,
    cajaLoading,
    cajaError,
    cuentas,
    cargarCatalogo,
    cargarMesas,
    cargarOrdenes,
    cargarVentas,
    cargarCuentas,
    cargarContextoCaja,
    cargarTodoPos,
    crearOrden,
    actualizarOrden,
    avanzarEstadoOrden,
    cancelarOrden,
    cobrarOrden,
    limpiarError: () => dispatch(limpiarErrorPos()),
  };
};
