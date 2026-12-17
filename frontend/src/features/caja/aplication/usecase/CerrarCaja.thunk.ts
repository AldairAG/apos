import { api } from "@/api/apiBase";
import { ApiResponse } from "@/api/apiTypes";
import { createAsyncThunk } from "@reduxjs/toolkit";
import { CerrarCajaRequest, CorteCajaDto } from "../../domain/Caja.types";

export const CerrarCajaThunk = createAsyncThunk<
    ApiResponse<CorteCajaDto>,
    CerrarCajaRequest,
    { rejectValue: string }
>(
    "caja/cerrarCaja",
    async ({ cajaId, efectivoContado }, { rejectWithValue }) => {
        try {
            const body = efectivoContado !== undefined ? { efectivoContado } : undefined;
            const response = await api.post<CorteCajaDto>(`/cajas/${cajaId}/cerrar`, body);
            if (!response.success) {
                return rejectWithValue(response.message);
            }
            return response;
        } catch (error: unknown) {
            const errorMessage = error instanceof Error ? error.message : "Error al cerrar la caja";
            return rejectWithValue(errorMessage);
        }
    }
);
