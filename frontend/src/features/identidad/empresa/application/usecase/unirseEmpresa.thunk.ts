import type { ApiResponse } from '@/api/apiTypes';
import { createAsyncThunk } from '@reduxjs/toolkit';
import type {
  EmpresaDto,
  UnirseEmpresaRequest,
} from '../../domain/types/empresa.types';
import { empresaApi } from '../../infrastructure/empresaApi';

export const unirseEmpresaThunk = createAsyncThunk<
  ApiResponse<EmpresaDto>,
  UnirseEmpresaRequest,
  { rejectValue: string }
>('empresa/unirse', async (payload, { rejectWithValue }) => {
  try {
    const response = await empresaApi.unirse(payload);
    if (!response.success) {
      return rejectWithValue(response.message);
    }
    return response;
  } catch (error: unknown) {
    const errorMessage =
      error instanceof Error
        ? error.message
        : 'Error al unirse a la empresa';
    return rejectWithValue(errorMessage);
  }
});
