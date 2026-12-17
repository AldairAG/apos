import type { ApiResponse } from '@/api/apiTypes';
import { createAsyncThunk } from '@reduxjs/toolkit';
import { sucursalApi } from '../../infrastructure/sucursalApi';

export const desactivarSucursalThunk = createAsyncThunk<
  ApiResponse<void>,
  number,
  { rejectValue: string }
>('sucursal/desactivar', async (sucursalId, { rejectWithValue }) => {
  try {
    const response = await sucursalApi.desactivar(sucursalId);
    return response.success ? response : rejectWithValue(response.message);
  } catch (error: unknown) {
    return rejectWithValue(
      error instanceof Error ? error.message : 'Error al desactivar la sucursal'
    );
  }
});
