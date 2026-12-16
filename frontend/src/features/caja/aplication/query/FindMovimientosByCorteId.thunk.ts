import { EgresoDto, IngresoDto } from "@/features/financiero/domain/types/financiero.types";
import { financieroApi } from "@/features/financiero/infrastructure/financieroApi";
import { createAsyncThunk } from "@reduxjs/toolkit";

export interface MovimientosCorteResult {
    ingresos: IngresoDto[];
    egresos: EgresoDto[];
}

export const findMovimientosByCorteIdThunk = createAsyncThunk<
    MovimientosCorteResult,
    number,
    { rejectValue: string }
>(
    "caja/findMovimientosByCorteId",
    async (corteCajaId, { rejectWithValue }) => {
        try {
            const [ingresosRes, egresosRes] = await Promise.all([
                financieroApi.listIngresosByCorte(corteCajaId),
                financieroApi.listEgresosByCorte(corteCajaId),
            ]);

            if (!ingresosRes.success) {
                return rejectWithValue(ingresosRes.message);
            }
            if (!egresosRes.success) {
                return rejectWithValue(egresosRes.message);
            }

            return {
                ingresos: ingresosRes.data ?? [],
                egresos: egresosRes.data ?? [],
            };
        } catch (error: unknown) {
            const errorMessage = error instanceof Error ? error.message : "Error al obtener los movimientos del corte";
            return rejectWithValue(errorMessage);
        }
    }
);
