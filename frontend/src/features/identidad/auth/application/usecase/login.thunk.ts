import { apiBase } from '@/api/apiBase';
import type { ApiResponse } from '@/api/apiTypes';
import { createAsyncThunk } from '@reduxjs/toolkit';
import type { AuthResponse, LoginRequest } from '../../domain/types/auth.types';
import { authApi } from '../../infrastructure/authApi';

export const loginThunk = createAsyncThunk<
  ApiResponse<AuthResponse>,
  LoginRequest,
  { rejectValue: string }
>('auth/login', async (loginRequest, { rejectWithValue }) => {
  try {
    const response = await authApi.login(loginRequest);
    if (!response.success) {
      return rejectWithValue(response.message);
    }
    await apiBase.setAuthToken(response.data.token);
    return response;
  } catch (error: unknown) {
    const errorMessage =
      error instanceof Error ? error.message : 'Error al iniciar sesión';
    return rejectWithValue(errorMessage);
  }
});
