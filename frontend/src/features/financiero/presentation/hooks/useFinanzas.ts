import { useCallback, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '@/store';
import {
  actualizarCuentaThunk,
  cargarCuentasEmpresaThunk,
  cargarMovimientosPorCuentaThunk,
  cargarMovimientosTodasCuentasThunk,
  clearFinancieroError,
  crearCuentaThunk,
  eliminarCuentaThunk,
  registrarEgresoFinancieroThunk,
  registrarIngresoFinancieroThunk,
  registrarTransferenciaFinancieraThunk,
  setCuentaActivaId,
} from '../../store/financiero.slice';
import {
  TIPO_EGRESO_LABELS,
  TIPO_INGRESO_LABELS,
  TipoCuenta,
  type MovimientoFinancieroItem,
  type RegistrarEgresoRequest,
  type RegistrarIngresoRequest,
  type RegistrarTransferenciaRequest,
  type SaveCuentaRequest,
} from '../../domain/types/financiero.types';

export function useFinanzas() {
  const dispatch = useDispatch<AppDispatch>();
  const state = useSelector((root: RootState) => root.financiero);
  const empresaId = useSelector(
    (root: RootState) => root.usuario.usuario?.empresa?.id
  );

  const cargarCuentas = useCallback(
    (targetEmpresaId?: number) => {
      const id = targetEmpresaId ?? empresaId;
      if (!id) return Promise.resolve([]);
      return dispatch(cargarCuentasEmpresaThunk(id)).unwrap();
    },
    [dispatch, empresaId]
  );

  const cargarMovimientos = useCallback(
    (cuentaId: number | null, cuentaIdsFallback?: number[]) => {
      if (cuentaId !== null) {
        return dispatch(cargarMovimientosPorCuentaThunk(cuentaId)).unwrap();
      }
      const ids = cuentaIdsFallback ?? state.cuentas.map((c) => c.id);
      return dispatch(cargarMovimientosTodasCuentasThunk(ids)).unwrap();
    },
    [dispatch, state.cuentas]
  );

  const seleccionarCuenta = useCallback(
    (cuentaId: number | null) => {
      dispatch(setCuentaActivaId(cuentaId));
    },
    [dispatch]
  );

  const limpiarError = useCallback(() => {
    dispatch(clearFinancieroError());
  }, [dispatch]);

  const crearCuenta = useCallback(
    (payload: SaveCuentaRequest) => dispatch(crearCuentaThunk(payload)).unwrap(),
    [dispatch]
  );

  const actualizarCuenta = useCallback(
    (id: number, data: SaveCuentaRequest) =>
      dispatch(actualizarCuentaThunk({ id, data })).unwrap(),
    [dispatch]
  );

  const eliminarCuenta = useCallback(
    (id: number) => dispatch(eliminarCuentaThunk(id)).unwrap(),
    [dispatch]
  );

  const registrarEgreso = useCallback(
    (request: RegistrarEgresoRequest) =>
      dispatch(
        registrarEgresoFinancieroThunk({ request, empresaId })
      ).unwrap(),
    [dispatch, empresaId]
  );

  const registrarIngreso = useCallback(
    (request: RegistrarIngresoRequest) =>
      dispatch(
        registrarIngresoFinancieroThunk({ request, empresaId })
      ).unwrap(),
    [dispatch, empresaId]
  );

  const registrarTransferencia = useCallback(
    (request: RegistrarTransferenciaRequest) =>
      dispatch(
        registrarTransferenciaFinancieraThunk({ request, empresaId })
      ).unwrap(),
    [dispatch, empresaId]
  );

  const cuentaActiva = useMemo(
    () => state.cuentas.find((c) => c.id === state.cuentaActivaId) ?? null,
    [state.cuentas, state.cuentaActivaId]
  );

  const resumenSaldos = useMemo(() => {
    let fisica = 0;
    let digital = 0;
    let deuda = 0;

    for (const cuenta of state.cuentas) {
      const saldo = Number(cuenta.saldo ?? 0);
      if (cuenta.tipo === TipoCuenta.FISICA) fisica += saldo;
      else if (cuenta.tipo === TipoCuenta.DIGITAL) digital += saldo;
      else if (cuenta.tipo === TipoCuenta.DEUDA) deuda += saldo;
    }

    return {
      total: fisica + digital - deuda,
      activos: fisica + digital,
      fisica,
      digital,
      deuda,
    };
  }, [state.cuentas]);

  const movimientosUnificados = useMemo<MovimientoFinancieroItem[]>(() => {
    const items: MovimientoFinancieroItem[] = [
      ...state.ingresos.map((i) => ({
        key: `ingreso-${i.id}`,
        id: i.id,
        clase: 'INGRESO' as const,
        subtipo: TIPO_INGRESO_LABELS[i.tipoIngreso] ?? i.tipoIngreso,
        monto: Number(i.monto ?? 0),
        cuentaId: i.cuentaId,
        createdAt: i.createdAt,
      })),
      ...state.egresos.map((e) => ({
        key: `egreso-${e.id}`,
        id: e.id,
        clase: 'GASTO' as const,
        subtipo: TIPO_EGRESO_LABELS[e.tipoEgreso] ?? e.tipoEgreso,
        monto: Number(e.monto ?? 0),
        cuentaId: e.cuentaId,
        createdAt: e.createdAt,
      })),
      ...state.transferencias.map((t) => ({
        key: `transferencia-${t.id}`,
        id: t.id,
        clase: 'TRANSFERENCIA' as const,
        subtipo: 'Transferencia',
        monto: Number(t.monto ?? 0),
        cuentaOrigenId: t.cuentaOrigenId,
        cuentaDestinoId: t.cuentaDestinoId,
        createdAt: t.createdAt,
      })),
    ];

    return items.sort((a, b) => {
      const timeA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const timeB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      return timeB - timeA;
    });
  }, [state.egresos, state.ingresos, state.transferencias]);

  return {
    ...state,
    empresaId,
    cuentaActiva,
    resumenSaldos,
    movimientosUnificados,
    cargarCuentas,
    cargarMovimientos,
    seleccionarCuenta,
    limpiarError,
    crearCuenta,
    actualizarCuenta,
    eliminarCuenta,
    registrarEgreso,
    registrarIngreso,
    registrarTransferencia,
  };
}
