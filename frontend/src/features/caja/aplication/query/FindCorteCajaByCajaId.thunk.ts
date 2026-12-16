import { api } from "@/api/apiBase";
import { ApiResponse } from "@/api/apiTypes";
import { createAsyncThunk } from "@reduxjs/toolkit";
import { CorteCajaDto } from "../../domain/Caja.types";

export const findCorteCajaByCajaIdThunk = createAsyncThunk<
    ApiResponse<CorteCajaDto>,
    number,
    { rejectValue: string }
>(
    "caja/findCorteCajaByCajaId",
    async (cajaId, { rejectWithValue }) => {
        try {
            const response = await api.get<CorteCajaDto>(`/cortes-caja/caja/${cajaId}/actual`);
            if (!response.success) {
                return rejectWithValue(response.message);
            }
            return response;
        } catch (error: unknown) {
            const errorMessage = error instanceof Error ? error.message : "Error al obtener el corte actual de caja";
            return rejectWithValue(errorMessage);
        }
    }
);
