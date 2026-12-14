import { createAsyncThunk } from '@reduxjs/toolkit';
import type { UsuarioDto } from '../../domain/types/usuario.types';
import { usuarioApi } from '../../infrastructure/usuarioApi';

export const obtenerUsuarioActualThunk = createAsyncThunk<
  UsuarioDto,
  void,
  { rejectValue: string }
>('usuario/obtenerUsuarioActual', async (_, { rejectWithValue }) => {
  try {
    const response = await usuarioApi.obtenerActual();
    if (!response.success) {
      return rejectWithValue(response.message);
    }
    return response.data;
  } catch (error: unknown) {
    const errorMessage =
      error instanceof Error
        ? error.message
        : 'Error al obtener el usuario actual';
    return rejectWithValue(errorMessage);
  }
});
