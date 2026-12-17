import {
  createAsyncThunk,
  createSlice,
  type PayloadAction,
} from "@reduxjs/toolkit";
import { posApi } from "../infrastructure/posApi";
import type {
  CatalogoPosCategoriaDto,
  CobrarOrdenRequest,
  CreateOrdenRequest,
  EstadoOrden,
  MesaPosDto,
  OrdenDto,
  UpdateOrdenRequest,
  VentaDto,
} from "../domain/types/pos.types";

const errorMessage = (error: unknown, fallback: string) =>
  error instanceof Error ? error.message : fallback;

export const fetchCatalogoPosThunk = createAsyncThunk<
  CatalogoPosCategoriaDto[],
  number,
  { rejectValue: string }
>("pos/fetchCatalogo", async (empresaId, { rejectWithValue }) => {
  try {
    const res = await posApi.getCatalogoByEmpresa(empresaId);
    if (!res.success) return rejectWithValue(res.message);
    return res.data;
  } catch (error) {
    return rejectWithValue(errorMessage(error, "No se pudo cargar el catálogo"));
  }
});

export const fetchMesasPosThunk = createAsyncThunk<
  MesaPosDto[],
  number,
  { rejectValue: string }
>("pos/fetchMesas", async (sucursalId, { rejectWithValue }) => {
  try {
    const res = await posApi.listMesasBySucursal(sucursalId);
    if (!res.success) return rejectWithValue(res.message);
    return res.data;
  } catch (error) {
    return rejectWithValue(errorMessage(error, "No se pudieron cargar las mesas"));
  }
});

export const fetchOrdenesPosThunk = createAsyncThunk<
  OrdenDto[],
  { sucursalId: number; estado?: EstadoOrden },
  { rejectValue: string }
>("pos/fetchOrdenes", async ({ sucursalId, estado }, { rejectWithValue }) => {
  try {
    const res = await posApi.listOrdenesBySucursal(sucursalId, estado);
    if (!res.success) return rejectWithValue(res.message);
    return res.data;
  } catch (error) {
    return rejectWithValue(errorMessage(error, "No se pudieron cargar las órdenes"));
  }
});

export const fetchVentasPosThunk = createAsyncThunk<
  VentaDto[],
  number,
  { rejectValue: string }
>("pos/fetchVentas", async (sucursalId, { rejectWithValue }) => {
  try {
    const res = await posApi.listVentasBySucursal(sucursalId);
    if (!res.success) return rejectWithValue(res.message);
    return res.data;
  } catch (error) {
    return rejectWithValue(errorMessage(error, "No se pudieron cargar las ventas"));
  }
});

export const createOrdenPosThunk = createAsyncThunk<
  OrdenDto,
  CreateOrdenRequest,
  { rejectValue: string }
>("pos/createOrden", async (request, { rejectWithValue }) => {
  try {
    const res = await posApi.createOrden(request);
    if (!res.success) return rejectWithValue(res.message);
    return res.data;
  } catch (error) {
    return rejectWithValue(errorMessage(error, "No se pudo crear la orden"));
  }
});

export const updateOrdenPosThunk = createAsyncThunk<
  OrdenDto,
  { ordenId: number; request: UpdateOrdenRequest },
  { rejectValue: string }
>("pos/updateOrden", async ({ ordenId, request }, { rejectWithValue }) => {
  try {
    const res = await posApi.updateOrden(ordenId, request);
    if (!res.success) return rejectWithValue(res.message);
    return res.data;
  } catch (error) {
    return rejectWithValue(errorMessage(error, "No se pudo actualizar la orden"));
  }
});

export const avanzarEstadoOrdenPosThunk = createAsyncThunk<
  OrdenDto,
  number,
  { rejectValue: string }
>("pos/avanzarEstadoOrden", async (ordenId, { rejectWithValue }) => {
  try {
    const res = await posApi.avanzarEstadoOrden(ordenId);
    if (!res.success) return rejectWithValue(res.message);
    return res.data;
  } catch (error) {
    return rejectWithValue(errorMessage(error, "No se pudo avanzar el estado"));
  }
});

export const cancelarOrdenPosThunk = createAsyncThunk<
  OrdenDto,
  number,
  { rejectValue: string }
>("pos/cancelarOrden", async (ordenId, { rejectWithValue }) => {
  try {
    const res = await posApi.cancelarOrden(ordenId);
    if (!res.success) return rejectWithValue(res.message);
    return res.data;
  } catch (error) {
    return rejectWithValue(errorMessage(error, "No se pudo cancelar la orden"));
  }
});

export const cobrarOrdenPosThunk = createAsyncThunk<
  OrdenDto,
  { ordenId: number; request: CobrarOrdenRequest },
  { rejectValue: string }
>("pos/cobrarOrden", async ({ ordenId, request }, { rejectWithValue }) => {
  try {
    const res = await posApi.cobrarOrden(ordenId, request);
    if (!res.success) return rejectWithValue(res.message);
    return res.data;
  } catch (error) {
    return rejectWithValue(errorMessage(error, "No se pudo cobrar la orden"));
  }
});

interface PosState {
  categoriasProductos: CatalogoPosCategoriaDto[];
  mesas: MesaPosDto[];
  ordenes: OrdenDto[];
  ventas: VentaDto[];
  catalogoLoading: boolean;
  mesasLoading: boolean;
  ordenesLoading: boolean;
  ventasLoading: boolean;
  saving: boolean;
  error: string | null;
}

const initialState: PosState = {
  categoriasProductos: [],
  mesas: [],
  ordenes: [],
  ventas: [],
  catalogoLoading: false,
  mesasLoading: false,
  ordenesLoading: false,
  ventasLoading: false,
  saving: false,
  error: null,
};

const upsertOrden = (ordenes: OrdenDto[], orden: OrdenDto) => {
  const idx = ordenes.findIndex((item) => item.id === orden.id);
  if (idx === -1) ordenes.unshift(orden);
  else ordenes[idx] = orden;
};

const posSlice = createSlice({
  name: "pos",
  initialState,
  reducers: {
    limpiarErrorPos(state) {
      state.error = null;
    },
    limpiarCatalogoPos(state) {
      state.categoriasProductos = [];
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCatalogoPosThunk.pending, (state) => {
        state.catalogoLoading = true;
        state.error = null;
      })
      .addCase(fetchCatalogoPosThunk.fulfilled, (state, action) => {
        state.catalogoLoading = false;
        state.categoriasProductos = action.payload;
      })
      .addCase(fetchCatalogoPosThunk.rejected, (state, action) => {
        state.catalogoLoading = false;
        state.error = action.payload ?? "No se pudo cargar el catálogo";
      })

      .addCase(fetchMesasPosThunk.pending, (state) => {
        state.mesasLoading = true;
      })
      .addCase(fetchMesasPosThunk.fulfilled, (state, action) => {
        state.mesasLoading = false;
        state.mesas = action.payload;
      })
      .addCase(fetchMesasPosThunk.rejected, (state, action) => {
        state.mesasLoading = false;
        state.error = action.payload ?? "No se pudieron cargar las mesas";
      })

      .addCase(fetchOrdenesPosThunk.pending, (state) => {
        state.ordenesLoading = true;
      })
      .addCase(fetchOrdenesPosThunk.fulfilled, (state, action) => {
        state.ordenesLoading = false;
        state.ordenes = action.payload;
      })
      .addCase(fetchOrdenesPosThunk.rejected, (state, action) => {
        state.ordenesLoading = false;
        state.error = action.payload ?? "No se pudieron cargar las órdenes";
      })

      .addCase(fetchVentasPosThunk.pending, (state) => {
        state.ventasLoading = true;
      })
      .addCase(fetchVentasPosThunk.fulfilled, (state, action) => {
        state.ventasLoading = false;
        state.ventas = action.payload;
      })
      .addCase(fetchVentasPosThunk.rejected, (state, action) => {
        state.ventasLoading = false;
        state.error = action.payload ?? "No se pudieron cargar las ventas";
      })

      .addMatcher(
        (action) =>
          [
            createOrdenPosThunk.pending.type,
            updateOrdenPosThunk.pending.type,
            avanzarEstadoOrdenPosThunk.pending.type,
            cancelarOrdenPosThunk.pending.type,
            cobrarOrdenPosThunk.pending.type,
          ].includes(action.type),
        (state) => {
          state.saving = true;
          state.error = null;
        }
      )
      .addMatcher(
        (action) =>
          [
            createOrdenPosThunk.fulfilled.type,
            updateOrdenPosThunk.fulfilled.type,
            avanzarEstadoOrdenPosThunk.fulfilled.type,
            cancelarOrdenPosThunk.fulfilled.type,
            cobrarOrdenPosThunk.fulfilled.type,
          ].includes(action.type),
        (state, action: PayloadAction<OrdenDto>) => {
          state.saving = false;
          upsertOrden(state.ordenes, action.payload);
        }
      )
      .addMatcher(
        (action) =>
          [
            createOrdenPosThunk.rejected.type,
            updateOrdenPosThunk.rejected.type,
            avanzarEstadoOrdenPosThunk.rejected.type,
            cancelarOrdenPosThunk.rejected.type,
            cobrarOrdenPosThunk.rejected.type,
          ].includes(action.type),
        (state, action: PayloadAction<string | undefined>) => {
          state.saving = false;
          state.error = action.payload ?? "No se pudo completar la operación";
        }
      );
  },
});

export const { limpiarErrorPos, limpiarCatalogoPos } = posSlice.actions;
export default posSlice.reducer;
