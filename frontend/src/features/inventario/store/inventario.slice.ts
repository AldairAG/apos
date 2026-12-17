import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import type {
  AjustarExistenciaRequest,
  CreateExistenciaRequest,
  ExistenciaDto,
  MaterialCatalogoDto,
  MovimientoInventarioDto,
  UpdateExistenciaMinimaRequest,
} from "../domain/types/inventario.types";
import { inventarioApi } from "../infrastructure/inventarioApi";

interface InventarioState {
  existencias: ExistenciaDto[];
  movimientos: MovimientoInventarioDto[];
  materialesCatalogo: MaterialCatalogoDto[];
  loading: boolean;
  loadingMovimientos: boolean;
  saving: boolean;
  error: string | null;
}

const initialState: InventarioState = {
  existencias: [],
  movimientos: [],
  materialesCatalogo: [],
  loading: false,
  loadingMovimientos: false,
  saving: false,
  error: null,
};

export const fetchExistenciasBySucursal = createAsyncThunk(
  "inventario/fetchExistenciasBySucursal",
  async (sucursalId: number, { rejectWithValue }) => {
    try {
      return await inventarioApi.listExistenciasBySucursal(sucursalId);
    } catch (e: any) {
      return rejectWithValue(e?.message || "No se pudo cargar el inventario");
    }
  }
);

export const fetchMovimientosBySucursal = createAsyncThunk(
  "inventario/fetchMovimientosBySucursal",
  async (sucursalId: number, { rejectWithValue }) => {
    try {
      return await inventarioApi.listMovimientosBySucursal(sucursalId);
    } catch (e: any) {
      return rejectWithValue(e?.message || "No se pudo cargar el historial de movimientos");
    }
  }
);

export const fetchMaterialesCatalogo = createAsyncThunk(
  "inventario/fetchMaterialesCatalogo",
  async (empresaId: number, { rejectWithValue }) => {
    try {
      return await inventarioApi.listMaterialesByEmpresa(empresaId);
    } catch (e: any) {
      return rejectWithValue(e?.message || "No se pudo cargar el catálogo de materiales");
    }
  }
);

export const createExistenciaThunk = createAsyncThunk(
  "inventario/createExistencia",
  async (payload: CreateExistenciaRequest, { rejectWithValue }) => {
    try {
      return await inventarioApi.createExistencia(payload);
    } catch (e: any) {
      return rejectWithValue(e?.message || "No se pudo registrar la existencia");
    }
  }
);

export const ajustarExistenciaThunk = createAsyncThunk(
  "inventario/ajustarExistencia",
  async (
    { id, payload }: { id: number; payload: AjustarExistenciaRequest },
    { rejectWithValue }
  ) => {
    try {
      return await inventarioApi.ajustarExistencia(id, payload);
    } catch (e: any) {
      return rejectWithValue(e?.message || "No se pudo registrar el movimiento");
    }
  }
);

export const updateExistenciaMinimaThunk = createAsyncThunk(
  "inventario/updateExistenciaMinima",
  async (
    { id, payload }: { id: number; payload: UpdateExistenciaMinimaRequest },
    { rejectWithValue }
  ) => {
    try {
      return await inventarioApi.updateExistenciaMinima(id, payload);
    } catch (e: any) {
      return rejectWithValue(e?.message || "No se pudo actualizar la existencia mínima");
    }
  }
);

const upsertExistencia = (list: ExistenciaDto[], item: ExistenciaDto) => {
  const index = list.findIndex((x) => x.id === item.id);
  if (index >= 0) {
    list[index] = item;
  } else {
    list.unshift(item);
  }
};

const inventarioSlice = createSlice({
  name: "inventario",
  initialState,
  reducers: {
    clearInventarioError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchExistenciasBySucursal.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchExistenciasBySucursal.fulfilled, (state, action) => {
        state.loading = false;
        state.existencias = action.payload;
      })
      .addCase(fetchExistenciasBySucursal.rejected, (state, action) => {
        state.loading = false;
        state.error = (action.payload as string) || "No se pudo cargar el inventario";
      })

      .addCase(fetchMovimientosBySucursal.pending, (state) => {
        state.loadingMovimientos = true;
      })
      .addCase(fetchMovimientosBySucursal.fulfilled, (state, action) => {
        state.loadingMovimientos = false;
        state.movimientos = action.payload;
      })
      .addCase(fetchMovimientosBySucursal.rejected, (state, action) => {
        state.loadingMovimientos = false;
        state.error = (action.payload as string) || "No se pudo cargar el historial de movimientos";
      })

      .addCase(fetchMaterialesCatalogo.fulfilled, (state, action) => {
        state.materialesCatalogo = action.payload;
      })

      .addCase(createExistenciaThunk.pending, (state) => {
        state.saving = true;
        state.error = null;
      })
      .addCase(createExistenciaThunk.fulfilled, (state, action) => {
        state.saving = false;
        upsertExistencia(state.existencias, action.payload);
      })
      .addCase(createExistenciaThunk.rejected, (state, action) => {
        state.saving = false;
        state.error = (action.payload as string) || "No se pudo registrar la existencia";
      })

      .addCase(ajustarExistenciaThunk.pending, (state) => {
        state.saving = true;
        state.error = null;
      })
      .addCase(ajustarExistenciaThunk.fulfilled, (state, action) => {
        state.saving = false;
        upsertExistencia(state.existencias, action.payload);
      })
      .addCase(ajustarExistenciaThunk.rejected, (state, action) => {
        state.saving = false;
        state.error = (action.payload as string) || "No se pudo registrar el movimiento";
      })

      .addCase(updateExistenciaMinimaThunk.pending, (state) => {
        state.saving = true;
        state.error = null;
      })
      .addCase(updateExistenciaMinimaThunk.fulfilled, (state, action) => {
        state.saving = false;
        upsertExistencia(state.existencias, action.payload);
      })
      .addCase(updateExistenciaMinimaThunk.rejected, (state, action) => {
        state.saving = false;
        state.error = (action.payload as string) || "No se pudo actualizar la existencia mínima";
      });
  },
});

export const { clearInventarioError } = inventarioSlice.actions;
export default inventarioSlice.reducer;
