import { api } from "@/api/apiBase";
import { ApiResponse } from "@/api/apiTypes";
import { createAsyncThunk } from "@reduxjs/toolkit";
import { CorteCajaDto } from "../../domain/Caja.types";

export const findHistorialCortesByCajaIdThunk = createAsyncThunk<
    ApiResponse<CorteCajaDto[]>,
    number,
    { rejectValue: string }
>(
    "caja/findHistorialCortesByCajaId",
    async (cajaId, { rejectWithValue }) => {
        try {
            const response = await api.get<CorteCajaDto[]>(`/cortes-caja/caja/${cajaId}`);
            if (!response.success) {
                return rejectWithValue(response.message);
            }
            return response;
        } catch (error: unknown) {
            const errorMessage = error instanceof Error ? error.message : "Error al obtener el historial de cortes";
            return rejectWithValue(errorMessage);
        }
    }
);
