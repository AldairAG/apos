import { AppDispatch, RootState } from "@/store";
import { useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import { findCajasBySucursalIdThunk } from "../../aplication/query/FindCajasBySucursalId.thunk";
import { findCorteCajaByCajaIdThunk } from "../../aplication/query/FindCorteCajaByCajaId.thunk";
import { findHistorialCortesByCajaIdThunk } from "../../aplication/query/FindHistorialCortesByCajaId.thunk";
import { findMovimientosByCorteIdThunk } from "../../aplication/query/FindMovimientosByCorteId.thunk";
import { AbrirCajaThunk } from "../../aplication/usecase/AbrirCaja.thunk";
import { CerrarCajaThunk } from "../../aplication/usecase/CerrarCaja.thunk";
import { crearCajaThunk } from "../../aplication/usecase/CrearCaja.thunk";
import { DesactivarCajaThunk } from "../../aplication/usecase/DesactivarCaja.thunk";
import { limpiarCajaSeleccionada, seleccionarCaja } from "../../store/CajaSlice";

const useCaja = () => {
    const dispatch = useDispatch<AppDispatch>();
    const {
        cajas,
        cajaSeleccionadaId,
        loading,
        error,
        corteCaja,
        historialCortes,
        ingresosCorte,
        egresosCorte,
    } = useSelector((state: RootState) => state.caja);

    const sucursalIdActual = useSelector(
        (state: RootState) => state.sucursal.sucursalSeleccionadaId
    );

    const cajaActual = cajas.find((c) => c.id === cajaSeleccionadaId) ?? null;

    const crearCaja = useCallback(
        async (nombre: string) => {
            return await dispatch(
                crearCajaThunk({ sucursalId: sucursalIdActual!, nombre })
            ).unwrap();
        },
        [dispatch, sucursalIdActual]
    );

    const findCajasBySucursalId = useCallback(
        (sucursalId: number) => {
            return dispatch(findCajasBySucursalIdThunk(sucursalId));
        },
        [dispatch]
    );

    const handleSeleccionarCaja = useCallback(
        (id: number) => {
            dispatch(seleccionarCaja(id));
        },
        [dispatch]
    );

    const handleLimpiarCajaSeleccionada = useCallback(
        () => {
            dispatch(limpiarCajaSeleccionada());
        },
        [dispatch]
    );

    const abrirCaja = useCallback(
        async (saldoInicial: number) => {
            return await dispatch(
                AbrirCajaThunk({ cajaId: cajaSeleccionadaId!, saldoInicial })
            ).unwrap();
        },
        [dispatch, cajaSeleccionadaId]
    );

    const cerrarCaja = useCallback(
        async (efectivoContado?: number) => {
            return await dispatch(
                CerrarCajaThunk({ cajaId: cajaSeleccionadaId!, efectivoContado })
            ).unwrap();
        },
        [dispatch, cajaSeleccionadaId]
    );

    const findCorteCajaActualByCajaId = useCallback(
        (cajaId: number) => {
            return dispatch(findCorteCajaByCajaIdThunk(cajaId));
        },
        [dispatch]
    );

    const findHistorialCortesByCajaId = useCallback(
        (cajaId: number) => {
            return dispatch(findHistorialCortesByCajaIdThunk(cajaId));
        },
        [dispatch]
    );

    const findMovimientosByCorteId = useCallback(
        (corteCajaId: number) => {
            return dispatch(findMovimientosByCorteIdThunk(corteCajaId));
        },
        [dispatch]
    );

    const desactivarCaja = useCallback(
        async (cajaId: number) => {
            await dispatch(DesactivarCajaThunk(cajaId)).unwrap();
        },
        [dispatch]
    );

    return {
        cajas,
        cajaSeleccionadaId,
        cajaActual,
        loading,
        error,
        corteCaja,
        historialCortes,
        ingresosCorte,
        egresosCorte,
        crearCaja,
        findCajasBySucursalId,
        handleSeleccionarCaja,
        handleLimpiarCajaSeleccionada,
        abrirCaja,
        cerrarCaja,
        findCorteCajaActualByCajaId,
        findHistorialCortesByCajaId,
        findMovimientosByCorteId,
        desactivarCaja,
    };
};

export default useCaja;
