import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import type {
  EjecutarProduccionRequest,
  RecetaProducibleDto,
  RegistroProduccionDto,
} from "../domain/types/produccion.types";
import { produccionApi } from "../infrastructure/produccionApi";

interface ProduccionState {
  recetas: RecetaProducibleDto[];
  historial: RegistroProduccionDto[];
  loadingRecetas: boolean;
  loadingHistorial: boolean;
  submitting: boolean;
  error: string | null;
}

const initialState: ProduccionState = {
  recetas: [],
  historial: [],
  loadingRecetas: false,
  loadingHistorial: false,
  submitting: false,
  error: null,
};

export const fetchRecetasProducibles = createAsyncThunk(
  "produccion/fetchRecetasProducibles",
  async (sucursalId: number, { rejectWithValue }) => {
    try {
      return await produccionApi.listRecetasProducibles(sucursalId);
    } catch (e: any) {
      return rejectWithValue(e?.message || "No se pudieron cargar las recetas producibles");
    }
  }
);

export const fetchHistorialProduccion = createAsyncThunk(
  "produccion/fetchHistorialProduccion",
  async (sucursalId: number, { rejectWithValue }) => {
    try {
      return await produccionApi.listHistorial(sucursalId);
    } catch (e: any) {
      return rejectWithValue(e?.message || "No se pudo cargar el historial de producción");
    }
  }
);

export const ejecutarProduccionThunk = createAsyncThunk(
  "produccion/ejecutarProduccion",
  async (
    {
      sucursalId,
      recetaId,
      payload,
    }: { sucursalId: number; recetaId: number; payload: EjecutarProduccionRequest },
    { rejectWithValue }
  ) => {
    try {
      return await produccionApi.ejecutarProduccion(sucursalId, recetaId, payload);
    } catch (e: any) {
      return rejectWithValue(e?.message || "No se pudo ejecutar la producción");
    }
  }
);

const produccionSlice = createSlice({
  name: "produccion",
  initialState,
  reducers: {
    clearProduccionError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchRecetasProducibles.pending, (state) => {
        state.loadingRecetas = true;
        state.error = null;
      })
      .addCase(fetchRecetasProducibles.fulfilled, (state, action) => {
        state.loadingRecetas = false;
        state.recetas = action.payload;
      })
      .addCase(fetchRecetasProducibles.rejected, (state, action) => {
        state.loadingRecetas = false;
        state.error = (action.payload as string) || "No se pudieron cargar las recetas producibles";
      })

      .addCase(fetchHistorialProduccion.pending, (state) => {
        state.loadingHistorial = true;
      })
      .addCase(fetchHistorialProduccion.fulfilled, (state, action) => {
        state.loadingHistorial = false;
        state.historial = action.payload;
      })
      .addCase(fetchHistorialProduccion.rejected, (state, action) => {
        state.loadingHistorial = false;
        state.error = (action.payload as string) || "No se pudo cargar el historial de producción";
      })

      .addCase(ejecutarProduccionThunk.pending, (state) => {
        state.submitting = true;
        state.error = null;
      })
      .addCase(ejecutarProduccionThunk.fulfilled, (state, action) => {
        state.submitting = false;
        state.historial.unshift(action.payload);
      })
      .addCase(ejecutarProduccionThunk.rejected, (state, action) => {
        state.submitting = false;
        state.error = (action.payload as string) || "No se pudo ejecutar la producción";
      });
  },
});

export const { clearProduccionError } = produccionSlice.actions;
export default produccionSlice.reducer;
