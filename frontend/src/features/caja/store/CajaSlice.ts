import { ApiResponse } from "@/api/apiTypes";
import { EgresoDto, IngresoDto } from "@/features/financiero/domain/types/financiero.types";
import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { findCajasBySucursalIdThunk } from "../aplication/query/FindCajasBySucursalId.thunk";
import { findCorteCajaByCajaIdThunk } from "../aplication/query/FindCorteCajaByCajaId.thunk";
import { findHistorialCortesByCajaIdThunk } from "../aplication/query/FindHistorialCortesByCajaId.thunk";
import { findMovimientosByCorteIdThunk, MovimientosCorteResult } from "../aplication/query/FindMovimientosByCorteId.thunk";
import { AbrirCajaThunk } from "../aplication/usecase/AbrirCaja.thunk";
import { CerrarCajaThunk } from "../aplication/usecase/CerrarCaja.thunk";
import { crearCajaThunk } from "../aplication/usecase/CrearCaja.thunk";
import { DesactivarCajaThunk } from "../aplication/usecase/DesactivarCaja.thunk";
import { CajaDto, CorteCajaDto } from "../domain/Caja.types";
import { EstadoCaja } from "../enum/Caja.Enums";

interface CajaState {
    cajas: CajaDto[];
    cajaSeleccionadaId: number | null;
    corteCaja: CorteCajaDto | null;
    historialCortes: CorteCajaDto[];
    ingresosCorte: IngresoDto[];
    egresosCorte: EgresoDto[];
    loading: boolean;
    error: string | null;
}

const initialState: CajaState = {
    cajas: [],
    cajaSeleccionadaId: null,
    corteCaja: null,
    historialCortes: [],
    ingresosCorte: [],
    egresosCorte: [],
    loading: false,
    error: null,
};

const cajaSlice = createSlice({
    name: "caja",
    initialState,
    reducers: {
        seleccionarCaja(state, action: PayloadAction<number>) {
            state.cajaSeleccionadaId = action.payload;
            const caja = state.cajas.find((c) => c.id === action.payload);
            state.corteCaja = caja?.corteActual ?? null;
            state.ingresosCorte = [];
            state.egresosCorte = [];
        },
        limpiarCajaSeleccionada(state) {
            state.cajaSeleccionadaId = null;
            state.corteCaja = null;
            state.historialCortes = [];
            state.ingresosCorte = [];
            state.egresosCorte = [];
        },
    },
    extraReducers: (builder) => {
        builder.addCase(findCajasBySucursalIdThunk.pending, (state) => {
            state.loading = true;
            state.error = null;
        });
        builder.addCase(findCajasBySucursalIdThunk.fulfilled, (state, action: PayloadAction<ApiResponse<CajaDto[]>>) => {
            state.loading = false;
            state.cajas = action.payload.data ?? [];
            const exists = state.cajas.some((c) => c.id === state.cajaSeleccionadaId);
            const selected = exists
                ? state.cajas.find((c) => c.id === state.cajaSeleccionadaId) ?? null
                : state.cajas[0] ?? null;
            state.cajaSeleccionadaId = selected?.id ?? null;
            state.corteCaja = selected?.corteActual ?? null;
        });
        builder.addCase(findCajasBySucursalIdThunk.rejected, (state, action: PayloadAction<string | undefined>) => {
            state.loading = false;
            state.error = action.payload ?? "Error desconocido";
        });

        builder.addCase(crearCajaThunk.pending, (state) => {
            state.loading = true;
            state.error = null;
        });
        builder.addCase(crearCajaThunk.fulfilled, (state, action: PayloadAction<ApiResponse<CajaDto>>) => {
            state.loading = false;
            state.cajas.push(action.payload.data);
            state.cajaSeleccionadaId = action.payload.data.id;
            state.corteCaja = action.payload.data.corteActual ?? null;
            state.historialCortes = [];
            state.ingresosCorte = [];
            state.egresosCorte = [];
        });
        builder.addCase(crearCajaThunk.rejected, (state, action: PayloadAction<string | undefined>) => {
            state.loading = false;
            state.error = action.payload ?? "Error desconocido";
        });

        builder.addCase(AbrirCajaThunk.pending, (state) => {
            state.loading = true;
            state.error = null;
        });
        builder.addCase(AbrirCajaThunk.fulfilled, (state, action: PayloadAction<ApiResponse<CajaDto>>) => {
            state.loading = false;
            const cajaActualizada = action.payload.data;
            const index = state.cajas.findIndex((caja) => caja.id === cajaActualizada.id);
            if (index !== -1) {
                state.cajas[index] = cajaActualizada;
            }
            state.corteCaja = cajaActualizada.corteActual ?? null;
            state.ingresosCorte = [];
            state.egresosCorte = [];
        });
        builder.addCase(AbrirCajaThunk.rejected, (state, action: PayloadAction<string | undefined>) => {
            state.loading = false;
            state.error = action.payload ?? "Error desconocido";
        });

        builder.addCase(CerrarCajaThunk.pending, (state) => {
            state.loading = true;
            state.error = null;
        });
        builder.addCase(CerrarCajaThunk.fulfilled, (state, action: PayloadAction<ApiResponse<CorteCajaDto>>) => {
            state.loading = false;
            const corteCerrado = action.payload.data;
            const index = state.cajas.findIndex((caja) => caja.id === corteCerrado.cajaId);
            if (index !== -1) {
                state.cajas[index] = {
                    ...state.cajas[index],
                    estadoCaja: EstadoCaja.CERRADA,
                    saldo: corteCerrado.saldoTotal,
                    saldoAnterior: corteCerrado.saldoTotal,
                    closedAt: corteCerrado.fechaCierre,
                    corteActual: null,
                };
            }
            state.corteCaja = null;
            state.ingresosCorte = [];
            state.egresosCorte = [];
            state.historialCortes = [
                corteCerrado,
                ...state.historialCortes.filter((c) => c.id !== corteCerrado.id),
            ];
        });
        builder.addCase(CerrarCajaThunk.rejected, (state, action: PayloadAction<string | undefined>) => {
            state.loading = false;
            state.error = action.payload ?? "Error desconocido";
        });

        builder.addCase(findCorteCajaByCajaIdThunk.pending, (state) => {
            state.loading = true;
            state.error = null;
        });
        builder.addCase(findCorteCajaByCajaIdThunk.fulfilled, (state, action: PayloadAction<ApiResponse<CorteCajaDto>>) => {
            state.loading = false;
            state.corteCaja = action.payload.data;
        });
        builder.addCase(findCorteCajaByCajaIdThunk.rejected, (state) => {
            state.loading = false;
            state.corteCaja = null;
        });

        builder.addCase(findHistorialCortesByCajaIdThunk.fulfilled, (state, action: PayloadAction<ApiResponse<CorteCajaDto[]>>) => {
            state.historialCortes = (action.payload.data ?? []).filter((c) => c.fechaCierre !== null);
        });

        builder.addCase(findMovimientosByCorteIdThunk.fulfilled, (state, action: PayloadAction<MovimientosCorteResult>) => {
            state.ingresosCorte = action.payload.ingresos;
            state.egresosCorte = action.payload.egresos;
        });

        builder.addCase(DesactivarCajaThunk.pending, (state) => {
            state.loading = true;
            state.error = null;
        });
        builder.addCase(DesactivarCajaThunk.fulfilled, (state, action) => {
            state.loading = false;
            const deletedId = action.meta.arg;
            state.cajas = state.cajas.filter((caja) => caja.id !== deletedId);
            if (state.cajaSeleccionadaId === deletedId) {
                const next = state.cajas[0] ?? null;
                state.cajaSeleccionadaId = next?.id ?? null;
                state.corteCaja = next?.corteActual ?? null;
                state.historialCortes = [];
                state.ingresosCorte = [];
                state.egresosCorte = [];
            }
        });
        builder.addCase(DesactivarCajaThunk.rejected, (state, action: PayloadAction<string | undefined>) => {
            state.loading = false;
            state.error = action.payload ?? "Error al desactivar la caja";
        });
    },
});

export const { seleccionarCaja, limpiarCajaSeleccionada } = cajaSlice.actions;
export default cajaSlice.reducer;
