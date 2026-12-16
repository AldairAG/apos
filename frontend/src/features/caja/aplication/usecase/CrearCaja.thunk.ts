import { api } from "@/api/apiBase";
import { ApiResponse } from "@/api/apiTypes";
import { createAsyncThunk } from "@reduxjs/toolkit";
import { CajaDto, CreateCajaRequest } from "../../domain/Caja.types";

export const crearCajaThunk = createAsyncThunk<
    ApiResponse<CajaDto>,
    CreateCajaRequest,
    { rejectValue: string }
>(
    "caja/crearCaja",
    async (payload, { rejectWithValue }) => {
        try {
            const response = await api.post<CajaDto>("/cajas", payload);
            if (!response.success) {
                return rejectWithValue(response.message);
            }
            return response;
        } catch (error: unknown) {
            const errorMessage = error instanceof Error ? error.message : "Error al crear la caja";
            return rejectWithValue(errorMessage);
        }
    }
);
