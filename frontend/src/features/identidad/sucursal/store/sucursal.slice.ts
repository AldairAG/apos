import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { findSucursalesByEmpresaThunk } from '../application/query/findSucursalesByEmpresa.thunk';
import { crearSucursalThunk } from '../application/usecase/crearSucursal.thunk';
import { desactivarSucursalThunk } from '../application/usecase/desactivarSucursal.thunk';
import type { SucursalDto } from '../domain/types/sucursal.types';

interface SucursalState {
  sucursales: SucursalDto[];
  sucursalSeleccionadaId: number | null;
  loading: boolean;
  error: string | null;
}

const initialState: SucursalState = {
  sucursales: [],
  sucursalSeleccionadaId: null,
  loading: false,
  error: null,
};

const sucursalSlice = createSlice({
  name: 'sucursal',
  initialState,
  reducers: {
    seleccionarSucursal(state, action: PayloadAction<number>) {
      state.sucursalSeleccionadaId = action.payload;
    },
    limpiarSucursalSeleccionada(state) {
      state.sucursalSeleccionadaId = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(crearSucursalThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(crearSucursalThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.sucursales.push(action.payload.data);
      })
      .addCase(crearSucursalThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Error al crear la sucursal';
      })
      .addCase(findSucursalesByEmpresaThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(findSucursalesByEmpresaThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.sucursales = action.payload.data;
      })
      .addCase(findSucursalesByEmpresaThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Error al obtener las sucursales';
      })
      .addCase(desactivarSucursalThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(desactivarSucursalThunk.fulfilled, (state, action) => {
        state.loading = false;
        const deletedId = action.meta.arg;
        state.sucursales = state.sucursales.filter(
          (sucursal) => sucursal.id !== deletedId
        );
        if (state.sucursalSeleccionadaId === deletedId) {
          state.sucursalSeleccionadaId = null;
        }
      })
      .addCase(desactivarSucursalThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Error al desactivar la sucursal';
      });
  },
});

export const { seleccionarSucursal, limpiarSucursalSeleccionada } =
  sucursalSlice.actions;
export default sucursalSlice.reducer;
