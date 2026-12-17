import type { ApiResponse } from '@/api/apiTypes';
import { createAsyncThunk } from '@reduxjs/toolkit';
import type { SucursalDto } from '../../domain/types/sucursal.types';
import { sucursalApi } from '../../infrastructure/sucursalApi';

export const findSucursalesByEmpresaThunk = createAsyncThunk<
  ApiResponse<SucursalDto[]>,
  void,
  { rejectValue: string }
>('sucursal/findSucursalesByEmpresa', async (_, { rejectWithValue }) => {
  try {
    const response = await sucursalApi.findByEmpresa();
    if (!response.success) {
      return rejectWithValue(response.message);
    }
    return response;
  } catch (error: unknown) {
    const errorMessage =
      error instanceof Error
        ? error.message
        : 'Error al obtener las sucursales';
    return rejectWithValue(errorMessage);
  }
});
