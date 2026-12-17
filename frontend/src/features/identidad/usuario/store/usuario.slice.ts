import type { ApiResponse } from '@/api/apiTypes';
import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { crearEmpresaThunk } from '../../empresa/application/usecase/crearEmpresa.thunk';
import { unirseEmpresaThunk } from '../../empresa/application/usecase/unirseEmpresa.thunk';
import type { EmpresaDto } from '../../empresa/domain/types/empresa.types';
import { obtenerUsuarioActualThunk } from '../application/query/obtenerUsuarioActual.thunk';
import type { UsuarioDto } from '../domain/types/usuario.types';

interface UsuarioState {
  usuario: UsuarioDto | null;
  loading: boolean;
  error: string | null;
}

const initialState: UsuarioState = {
  usuario: null,
  loading: false,
  error: null,
};

const usuarioSlice = createSlice({
  name: 'usuario',
  initialState,
  reducers: {
    setUsuario(state, action: PayloadAction<UsuarioDto>) {
      state.usuario = action.payload;
      state.error = null;
    },
    clearUsuario(state) {
      state.usuario = null;
      state.error = null;
    },
    removerCuenta(state, action: PayloadAction<number>) {
      if (state.usuario?.empresa?.cuentas) {
        state.usuario.empresa.cuentas = state.usuario.empresa.cuentas.filter(
          (cuenta) => cuenta.id !== action.payload
        );
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(obtenerUsuarioActualThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        obtenerUsuarioActualThunk.fulfilled,
        (state, action: PayloadAction<UsuarioDto>) => {
          state.loading = false;
          state.usuario = action.payload;
          state.error = null;
        }
      )
      .addCase(obtenerUsuarioActualThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Error al obtener el usuario actual';
      })
      .addCase(crearEmpresaThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        crearEmpresaThunk.fulfilled,
        (state, action: PayloadAction<ApiResponse<EmpresaDto>>) => {
          if (state.usuario) {
            state.usuario.empresa = action.payload.data;
          }
          state.loading = false;
          state.error = null;
        }
      )
      .addCase(crearEmpresaThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Error al crear la empresa';
      })
      .addCase(unirseEmpresaThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        unirseEmpresaThunk.fulfilled,
        (state, action: PayloadAction<ApiResponse<EmpresaDto>>) => {
          if (state.usuario) {
            state.usuario.empresa = action.payload.data;
          }
          state.loading = false;
          state.error = null;
        }
      )
      .addCase(unirseEmpresaThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Error al unirse a la empresa';
      });
  },
});

export const { setUsuario, clearUsuario, removerCuenta } = usuarioSlice.actions;
export default usuarioSlice.reducer;
