import type { ApiResponse } from '@/api/apiTypes';
import { createAsyncThunk } from '@reduxjs/toolkit';
import type {
  CrearSucursalRequest,
  SucursalDto,
} from '../../domain/types/sucursal.types';
import { sucursalApi } from '../../infrastructure/sucursalApi';

export const crearSucursalThunk = createAsyncThunk<
  ApiResponse<SucursalDto>,
  CrearSucursalRequest,
  { rejectValue: string }
>('sucursal/crearSucursal', async (payload, { rejectWithValue }) => {
  try {
    
    const response = await sucursalApi.crear(payload);
    if (!response.success) {
      return rejectWithValue(response.message);
    }
    return response;
  } catch (error: unknown) {
    const errorMessage =
      error instanceof Error ? error.message : 'Error al crear la sucursal';
    return rejectWithValue(errorMessage);
  }
});
