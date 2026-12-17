import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import { financieroApi } from '../infrastructure/financieroApi';
import type {
  CuentaDto,
  EgresoDto,
  IngresoDto,
  RegistrarEgresoRequest,
  RegistrarIngresoRequest,
  RegistrarTransferenciaRequest,
  SaveCuentaRequest,
  TransferenciaDto,
} from '../domain/types/financiero.types';

interface FinancieroState {
  cuentas: CuentaDto[];
  cuentaActivaId: number | null;
  egresos: EgresoDto[];
  ingresos: IngresoDto[];
  transferencias: TransferenciaDto[];
  loadingCuentas: boolean;
  loadingMovimientos: boolean;
  submitting: boolean;
  error: string | null;
}

const initialState: FinancieroState = {
  cuentas: [],
  cuentaActivaId: null,
  egresos: [],
  ingresos: [],
  transferencias: [],
  loadingCuentas: false,
  loadingMovimientos: false,
  submitting: false,
  error: null,
};

const getErrorMessage = (error: unknown, fallback: string): string => {
  if (error instanceof Error && error.message) return error.message;
  if (typeof error === 'string') return error;
  return fallback;
};

export const cargarCuentasEmpresaThunk = createAsyncThunk<
  CuentaDto[],
  number,
  { rejectValue: string }
>('financiero/cargarCuentasEmpresa', async (empresaId, { rejectWithValue }) => {
  try {
    const response = await financieroApi.listCuentasByEmpresa(empresaId);
    return response.data ?? [];
  } catch (error) {
    return rejectWithValue(getErrorMessage(error, 'Error al cargar las cuentas'));
  }
});

export const cargarMovimientosPorCuentaThunk = createAsyncThunk<
  {
    egresos: EgresoDto[];
    ingresos: IngresoDto[];
    transferencias: TransferenciaDto[];
  },
  number,
  { rejectValue: string }
>('financiero/cargarMovimientosPorCuenta', async (cuentaId, { rejectWithValue }) => {
  try {
    const [egresosRes, ingresosRes, transferenciasRes] = await Promise.all([
      financieroApi.listEgresosByCuenta(cuentaId),
      financieroApi.listIngresosByCuenta(cuentaId),
      financieroApi.listTransferenciasByCuenta(cuentaId),
    ]);
    return {
      egresos: egresosRes.data ?? [],
      ingresos: ingresosRes.data ?? [],
      transferencias: transferenciasRes.data ?? [],
    };
  } catch (error) {
    return rejectWithValue(
      getErrorMessage(error, 'Error al cargar movimientos de la cuenta')
    );
  }
});

export const cargarMovimientosTodasCuentasThunk = createAsyncThunk<
  {
    egresos: EgresoDto[];
    ingresos: IngresoDto[];
    transferencias: TransferenciaDto[];
  },
  number[],
  { rejectValue: string }
>(
  'financiero/cargarMovimientosTodasCuentas',
  async (cuentaIds, { rejectWithValue }) => {
    try {
      if (cuentaIds.length === 0) {
        return { egresos: [], ingresos: [], transferencias: [] };
      }

      const results = await Promise.all(
        cuentaIds.map(async (cuentaId) => {
          const [egresosRes, ingresosRes, transferenciasRes] = await Promise.all([
            financieroApi.listEgresosByCuenta(cuentaId),
            financieroApi.listIngresosByCuenta(cuentaId),
            financieroApi.listTransferenciasByCuenta(cuentaId),
          ]);
          return {
            egresos: egresosRes.data ?? [],
            ingresos: ingresosRes.data ?? [],
            transferencias: transferenciasRes.data ?? [],
          };
        })
      );

      const egresosMap = new Map<number, EgresoDto>();
      const ingresosMap = new Map<number, IngresoDto>();
      const transferenciasMap = new Map<number, TransferenciaDto>();

      for (const item of results) {
        item.egresos.forEach((e) => egresosMap.set(e.id, e));
        item.ingresos.forEach((i) => ingresosMap.set(i.id, i));
        item.transferencias.forEach((t) => transferenciasMap.set(t.id, t));
      }

      return {
        egresos: Array.from(egresosMap.values()),
        ingresos: Array.from(ingresosMap.values()),
        transferencias: Array.from(transferenciasMap.values()),
      };
    } catch (error) {
      return rejectWithValue(
        getErrorMessage(error, 'Error al cargar movimientos financieros')
      );
    }
  }
);

export const crearCuentaThunk = createAsyncThunk<
  CuentaDto,
  SaveCuentaRequest,
  { rejectValue: string }
>('financiero/crearCuenta', async (payload, { rejectWithValue }) => {
  try {
    const response = await financieroApi.createCuenta(payload);
    return response.data;
  } catch (error) {
    return rejectWithValue(getErrorMessage(error, 'Error al crear la cuenta'));
  }
});

export const actualizarCuentaThunk = createAsyncThunk<
  CuentaDto,
  { id: number; data: SaveCuentaRequest },
  { rejectValue: string }
>('financiero/actualizarCuenta', async ({ id, data }, { rejectWithValue }) => {
  try {
    const response = await financieroApi.updateCuenta(id, data);
    return response.data;
  } catch (error) {
    return rejectWithValue(
      getErrorMessage(error, 'Error al actualizar la cuenta')
    );
  }
});

export const eliminarCuentaThunk = createAsyncThunk<
  number,
  number,
  { rejectValue: string }
>('financiero/eliminarCuenta', async (id, { rejectWithValue }) => {
  try {
    await financieroApi.deleteCuenta(id);
    return id;
  } catch (error) {
    return rejectWithValue(
      getErrorMessage(error, 'Error al eliminar la cuenta')
    );
  }
});

export const registrarEgresoFinancieroThunk = createAsyncThunk<
  EgresoDto,
  { request: RegistrarEgresoRequest; empresaId?: number },
  { rejectValue: string }
>(
  'financiero/registrarEgreso',
  async ({ request, empresaId }, { dispatch, rejectWithValue }) => {
    try {
      const response = await financieroApi.registrarEgreso(request);
      if (empresaId) {
        void dispatch(cargarCuentasEmpresaThunk(empresaId));
      }
      return response.data;
    } catch (error) {
      return rejectWithValue(
        getErrorMessage(error, 'Error al registrar el gasto')
      );
    }
  }
);

export const registrarIngresoFinancieroThunk = createAsyncThunk<
  IngresoDto,
  { request: RegistrarIngresoRequest; empresaId?: number },
  { rejectValue: string }
>(
  'financiero/registrarIngreso',
  async ({ request, empresaId }, { dispatch, rejectWithValue }) => {
    try {
      const response = await financieroApi.registrarIngreso(request);
      if (empresaId) {
        void dispatch(cargarCuentasEmpresaThunk(empresaId));
      }
      return response.data;
    } catch (error) {
      return rejectWithValue(
        getErrorMessage(error, 'Error al registrar el ingreso')
      );
    }
  }
);

export const registrarTransferenciaFinancieraThunk = createAsyncThunk<
  TransferenciaDto,
  { request: RegistrarTransferenciaRequest; empresaId?: number },
  { rejectValue: string }
>(
  'financiero/registrarTransferencia',
  async ({ request, empresaId }, { dispatch, rejectWithValue }) => {
    try {
      const response = await financieroApi.registrarTransferencia(request);
      if (empresaId) {
        void dispatch(cargarCuentasEmpresaThunk(empresaId));
      }
      return response.data;
    } catch (error) {
      return rejectWithValue(
        getErrorMessage(error, 'Error al registrar la transferencia')
      );
    }
  }
);

const financieroSlice = createSlice({
  name: 'financiero',
  initialState,
  reducers: {
    setCuentaActivaId: (state, action: PayloadAction<number | null>) => {
      state.cuentaActivaId = action.payload;
    },
    clearFinancieroError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(cargarCuentasEmpresaThunk.pending, (state) => {
        state.loadingCuentas = true;
        state.error = null;
      })
      .addCase(cargarCuentasEmpresaThunk.fulfilled, (state, action) => {
        state.cuentas = action.payload;
        state.loadingCuentas = false;
        if (
          state.cuentaActivaId !== null &&
          !action.payload.some((c) => c.id === state.cuentaActivaId)
        ) {
          state.cuentaActivaId = null;
        }
      })
      .addCase(cargarCuentasEmpresaThunk.rejected, (state, action) => {
        state.loadingCuentas = false;
        state.error = action.payload ?? 'Error al cargar cuentas';
      })

      .addCase(cargarMovimientosPorCuentaThunk.pending, (state) => {
        state.loadingMovimientos = true;
        state.error = null;
      })
      .addCase(cargarMovimientosPorCuentaThunk.fulfilled, (state, action) => {
        state.egresos = action.payload.egresos;
        state.ingresos = action.payload.ingresos;
        state.transferencias = action.payload.transferencias;
        state.loadingMovimientos = false;
      })
      .addCase(cargarMovimientosPorCuentaThunk.rejected, (state, action) => {
        state.loadingMovimientos = false;
        state.error = action.payload ?? 'Error al cargar movimientos';
      })

      .addCase(cargarMovimientosTodasCuentasThunk.pending, (state) => {
        state.loadingMovimientos = true;
        state.error = null;
      })
      .addCase(cargarMovimientosTodasCuentasThunk.fulfilled, (state, action) => {
        state.egresos = action.payload.egresos;
        state.ingresos = action.payload.ingresos;
        state.transferencias = action.payload.transferencias;
        state.loadingMovimientos = false;
      })
      .addCase(cargarMovimientosTodasCuentasThunk.rejected, (state, action) => {
        state.loadingMovimientos = false;
        state.error = action.payload ?? 'Error al cargar movimientos';
      })

      .addCase(crearCuentaThunk.pending, (state) => {
        state.submitting = true;
        state.error = null;
      })
      .addCase(crearCuentaThunk.fulfilled, (state, action) => {
        state.cuentas.push(action.payload);
        state.submitting = false;
      })
      .addCase(crearCuentaThunk.rejected, (state, action) => {
        state.submitting = false;
        state.error = action.payload ?? 'Error al crear cuenta';
      })

      .addCase(actualizarCuentaThunk.pending, (state) => {
        state.submitting = true;
        state.error = null;
      })
      .addCase(actualizarCuentaThunk.fulfilled, (state, action) => {
        const idx = state.cuentas.findIndex((c) => c.id === action.payload.id);
        if (idx >= 0) {
          state.cuentas[idx] = action.payload;
        }
        state.submitting = false;
      })
      .addCase(actualizarCuentaThunk.rejected, (state, action) => {
        state.submitting = false;
        state.error = action.payload ?? 'Error al actualizar cuenta';
      })

      .addCase(eliminarCuentaThunk.pending, (state) => {
        state.submitting = true;
        state.error = null;
      })
      .addCase(eliminarCuentaThunk.fulfilled, (state, action) => {
        state.cuentas = state.cuentas.filter((c) => c.id !== action.payload);
        if (state.cuentaActivaId === action.payload) {
          state.cuentaActivaId = null;
        }
        state.submitting = false;
      })
      .addCase(eliminarCuentaThunk.rejected, (state, action) => {
        state.submitting = false;
        state.error = action.payload ?? 'Error al eliminar cuenta';
      })

      .addCase(registrarEgresoFinancieroThunk.pending, (state) => {
        state.submitting = true;
        state.error = null;
      })
      .addCase(registrarEgresoFinancieroThunk.fulfilled, (state, action) => {
        state.egresos.unshift(action.payload);
        state.submitting = false;
      })
      .addCase(registrarEgresoFinancieroThunk.rejected, (state, action) => {
        state.submitting = false;
        state.error = action.payload ?? 'Error al registrar gasto';
      })

      .addCase(registrarIngresoFinancieroThunk.pending, (state) => {
        state.submitting = true;
        state.error = null;
      })
      .addCase(registrarIngresoFinancieroThunk.fulfilled, (state, action) => {
        state.ingresos.unshift(action.payload);
        state.submitting = false;
      })
      .addCase(registrarIngresoFinancieroThunk.rejected, (state, action) => {
        state.submitting = false;
        state.error = action.payload ?? 'Error al registrar ingreso';
      })

      .addCase(registrarTransferenciaFinancieraThunk.pending, (state) => {
        state.submitting = true;
        state.error = null;
      })
      .addCase(
        registrarTransferenciaFinancieraThunk.fulfilled,
        (state, action) => {
          state.transferencias.unshift(action.payload);
          state.submitting = false;
        }
      )
      .addCase(
        registrarTransferenciaFinancieraThunk.rejected,
        (state, action) => {
          state.submitting = false;
          state.error = action.payload ?? 'Error al registrar transferencia';
        }
      );
  },
});

export const { setCuentaActivaId, clearFinancieroError } =
  financieroSlice.actions;
export default financieroSlice.reducer;
