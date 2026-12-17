import { api } from "@/api/apiBase";
import { ApiResponse } from "@/api/apiTypes";
import { createAsyncThunk } from "@reduxjs/toolkit";
import { AbrirCajaRequest, CajaDto } from "../../domain/Caja.types";

export const AbrirCajaThunk = createAsyncThunk<
    ApiResponse<CajaDto>,
    AbrirCajaRequest,
    { rejectValue: string }
>(
    "caja/abrirCaja",
    async ({ cajaId, saldoInicial }, { rejectWithValue }) => {
        try {
            const response = await api.post<CajaDto>(`/cajas/${cajaId}/abrir`, { saldoInicial });
            if (!response.success) {
                return rejectWithValue(response.message);
            }
            return response;
        } catch (error: unknown) {
            const errorMessage = error instanceof Error ? error.message : "Error al abrir la caja";
            return rejectWithValue(errorMessage);
        }
    }
);
