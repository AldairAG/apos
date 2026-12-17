import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { loginThunk } from '../application/usecase/login.thunk';
import { registroThunk } from '../application/usecase/registro.thunk';

interface AuthState {
  token: string | null;
  id: number | null;
  loading: boolean;
  error: string | null;
  isAuthenticated: boolean;
}

const initialState: AuthState = {
  token: null,
  id: null,
  loading: false,
  error: null,
  isAuthenticated: false,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logout(state) {
      state.token = null;
      state.id = null;
      state.isAuthenticated = false;
      state.error = null;
    },
    setToken(state, action: PayloadAction<string>) {
      state.token = action.payload;
      state.isAuthenticated = !!action.payload;
    },
    clearAuthError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(registroThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(registroThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.token = action.payload.data.token;
        state.id = action.payload.data.id ?? null;
        state.isAuthenticated = !!action.payload.data.token;
        state.error = null;
      })
      .addCase(registroThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Error en el registro';
      })
      .addCase(loginThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.token = action.payload.data.token;
        state.id = action.payload.data.id ?? null;
        state.isAuthenticated = !!action.payload.data.token;
        state.error = null;
      })
      .addCase(loginThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Error al iniciar sesión';
      });
  },
});

export const { logout, setToken, clearAuthError } = authSlice.actions;
export default authSlice.reducer;
