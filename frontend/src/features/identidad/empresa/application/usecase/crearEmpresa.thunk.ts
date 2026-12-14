import type { ApiResponse } from '@/api/apiTypes';
import { createAsyncThunk } from '@reduxjs/toolkit';
import type {
  CrearEmpresaRequest,
  EmpresaDto,
} from '../../domain/types/empresa.types';
import { empresaApi } from '../../infrastructure/empresaApi';

export const crearEmpresaThunk = createAsyncThunk<
  ApiResponse<EmpresaDto>,
  CrearEmpresaRequest,
  { rejectValue: string }
>('empresa/crear', async (empresa, { rejectWithValue }) => {
  try {
    const response = await empresaApi.crear(empresa);
    if (!response.success) {
      return rejectWithValue(response.message);
    }
    return response;
  } catch (error: unknown) {
    const errorMessage =
      error instanceof Error ? error.message : 'Error al crear la empresa';
    return rejectWithValue(errorMessage);
  }
});
