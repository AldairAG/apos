import { apiBase } from '@/api/apiBase';
import type { ApiResponse } from '@/api/apiTypes';
import { createAsyncThunk } from '@reduxjs/toolkit';
import type {
  AuthResponse,
  RegistroRequest,
} from '../../domain/types/auth.types';
import { authApi } from '../../infrastructure/authApi';

export const registroThunk = createAsyncThunk<
  ApiResponse<AuthResponse>,
  RegistroRequest,
  { rejectValue: string }
>('auth/registro', async (registroRequest, { rejectWithValue }) => {
  try {
    const response = await authApi.registro(registroRequest);
    if (!response.success) {
      return rejectWithValue(response.message);
    }
    if (response.data?.token) {
      await apiBase.setAuthToken(response.data.token);
    }
    return response;
  } catch (error: unknown) {
    const errorMessage =
      error instanceof Error ? error.message : 'Error en el registro';
    return rejectWithValue(errorMessage);
  }
});
