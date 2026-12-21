import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  create as createAxios,
  isAxiosError,
  type AxiosInstance,
  type AxiosRequestConfig,
} from 'axios';
import type { ApiResponse, RequestData, UploadProgressEvent } from './apiTypes';

const AUTH_TOKEN_KEY = 'auth_token';

// Configuración base de la API mediante variable de entorno de Expo
//const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL?.replace(/\/+$/, '') || 'http://localhost:8080/api';
const API_BASE_URL = 'https://kayro.tech/apos/api';

// Rutas públicas que no requieren autenticación (alineadas con SecurityConfig)
const PUBLIC_ROUTES = ['/usuarios/auth/registro', '/usuarios/auth/login'];

const isPublicRoute = (url: string): boolean => {
  return PUBLIC_ROUTES.some((route) => url.includes(route));
};

class ApiBase {
  private axiosInstance: AxiosInstance;
  private store: any | null = null;

  constructor() {
    this.axiosInstance = createAxios({
      baseURL: API_BASE_URL,
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
    });

    this.setupInterceptors();
  }

  public setStore(store: any) {
    this.store = store;
  }

  private setupInterceptors() {
    this.axiosInstance.interceptors.request.use(
      async (config) => {
        try {
          const routeIsPublic = isPublicRoute(config.url || '');

          if (!routeIsPublic) {
            let token = this.getTokenFromRedux();

            if (!token) {
              token = await this.getTokenFromStorage();
            }

            if (token) {
              config.headers.Authorization = `Bearer ${token}`;
            }
          }
        } catch (error) {
          console.error('Error al obtener el token:', error);
        }

        return config;
      },
      (error) => Promise.reject(error)
    );

    this.axiosInstance.interceptors.response.use(
      (response) => response,
      async (error) => {
        if (error.response?.status === 401) {
          await this.handleUnauthorized();
        }

        return Promise.reject(error);
      }
    );
  }

  private getTokenFromRedux(): string | null {
    try {
      if (!this.store) return null;
      const state = this.store.getState();
      return state?.auth?.token || null;
    } catch {
      return null;
    }
  }

  private async getTokenFromStorage(): Promise<string | null> {
    try {
      return await AsyncStorage.getItem(AUTH_TOKEN_KEY);
    } catch {
      return null;
    }
  }

  private async handleUnauthorized() {
    try {
      await AsyncStorage.removeItem(AUTH_TOKEN_KEY);
      delete this.axiosInstance.defaults.headers.common['Authorization'];

      if (this.store) {
        try {
          const module = await import(
            '../features/identidad/auth/store/auth.slice'
          );
          this.store.dispatch(module.logout());
        } catch {
          try {
            this.store.dispatch({ type: 'auth/logout' });
          } catch (err) {
            console.error('No se pudo dispatch logout:', err);
          }
        }
      }
    } catch (error) {
      console.error('Error al limpiar la sesión:', error);
    }
  }

  public syncTokenFromRedux(): void {
    const token = this.getTokenFromRedux();
    if (token) {
      this.axiosInstance.defaults.headers.common['Authorization'] =
        `Bearer ${token}`;
    } else {
      delete this.axiosInstance.defaults.headers.common['Authorization'];
    }
  }

  public async initializeAuthFromStorage(): Promise<void> {
    try {
      const token = await AsyncStorage.getItem(AUTH_TOKEN_KEY);
      if (token) {
        this.axiosInstance.defaults.headers.common['Authorization'] =
          `Bearer ${token}`;
      }
    } catch (error) {
      console.error('Error al inicializar token:', error);
    }
  }

  async uploadFile<T>(
    url: string,
    file: FormData,
    onUploadProgress?: (progressEvent: UploadProgressEvent) => void
  ): Promise<ApiResponse<T>> {
    try {
      const response = await this.axiosInstance.post<ApiResponse<T>>(
        url,
        file,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
          onUploadProgress: onUploadProgress
            ? (progressEvent) => {
              const customEvent: UploadProgressEvent = {
                loaded: progressEvent.loaded,
                total: progressEvent.total,
                progress: progressEvent.total
                  ? (progressEvent.loaded / progressEvent.total) * 100
                  : 0,
                lengthComputable: progressEvent.lengthComputable,
              };
              onUploadProgress(customEvent);
            }
            : undefined,
        }
      );
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  descargarArchivo = async (fileName: string): Promise<Blob> => {
    try {
      let token = this.getTokenFromRedux();
      if (!token) {
        token = await this.getTokenFromStorage();
      }

      const response = await fetch(`${API_BASE_URL}/${fileName}`, {
        headers: {
          Authorization: token ? `Bearer ${token}` : '',
        },
      });

      if (!response.ok) {
        throw new Error(`Error al obtener archivo: ${response.statusText}`);
      }

      const contentType =
        response.headers.get('Content-Type') || 'application/octet-stream';
      const arrayBuffer = await response.arrayBuffer();
      return new Blob([arrayBuffer], { type: contentType });
    } catch (error) {
      console.error('Error al descargar archivo:', error);
      throw error;
    }
  };

  async setAuthToken(token: string): Promise<void> {
    try {
      const normalizedToken = token.startsWith('Bearer ')
        ? token.replace(/^Bearer\s+/i, '')
        : token;
      await AsyncStorage.setItem(AUTH_TOKEN_KEY, normalizedToken);
      this.axiosInstance.defaults.headers.common['Authorization'] =
        `Bearer ${normalizedToken}`;
    } catch (error) {
      console.error('Error al establecer el token:', error);
    }
  }

  async clearAuthToken(): Promise<void> {
    try {
      await AsyncStorage.removeItem(AUTH_TOKEN_KEY);
      delete this.axiosInstance.defaults.headers.common['Authorization'];
    } catch (error) {
      console.error('Error al limpiar el token:', error);
    }
  }

  getAxiosInstance(): AxiosInstance {
    return this.axiosInstance;
  }

  private handleError(error: unknown): Error {
    let errorMessage = 'Error desconocido';

    if (isAxiosError(error)) {
      if (error.response?.data) {
        const serverError = error.response.data;
        if (serverError.message) {
          errorMessage = serverError.message;
        } else if (typeof serverError === 'string') {
          errorMessage = serverError;
        }
      } else if (error.message) {
        errorMessage = error.message;
      }
    } else if (error instanceof Error) {
      errorMessage = error.message;
    }

    return new Error(errorMessage);
  }

  async get<T>(
    url: string,
    config?: AxiosRequestConfig
  ): Promise<ApiResponse<T>> {
    try {
      const response = await this.axiosInstance.get<ApiResponse<T>>(url, config);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async post<T>(
    url: string,
    data?: RequestData,
    config?: AxiosRequestConfig
  ): Promise<ApiResponse<T>> {
    try {
      const response = await this.axiosInstance.post<ApiResponse<T>>(
        url,
        data,
        config
      );
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async put<T>(
    url: string,
    data?: RequestData,
    config?: AxiosRequestConfig
  ): Promise<ApiResponse<T>> {
    try {
      const response = await this.axiosInstance.put<ApiResponse<T>>(
        url,
        data,
        config
      );
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async patch<T>(
    url: string,
    data?: RequestData,
    config?: AxiosRequestConfig
  ): Promise<ApiResponse<T>> {
    try {
      const response = await this.axiosInstance.patch<ApiResponse<T>>(
        url,
        data,
        config
      );
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async delete<T>(
    url: string,
    config?: AxiosRequestConfig
  ): Promise<ApiResponse<T>> {
    try {
      const response = await this.axiosInstance.delete<ApiResponse<T>>(
        url,
        config
      );
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }
}

export const apiBase = new ApiBase();
export { API_BASE_URL, ApiBase };

export const api = {
  uploadFile: <T>(
    url: string,
    file: FormData,
    onUploadProgress?: (progressEvent: UploadProgressEvent) => void
  ) => apiBase.uploadFile<T>(url, file, onUploadProgress),
  descargarArchivo: (fileName: string) => apiBase.descargarArchivo(fileName),
  get: <T>(url: string, config?: AxiosRequestConfig) =>
    apiBase.get<T>(url, config),
  post: <T>(url: string, data?: RequestData, config?: AxiosRequestConfig) =>
    apiBase.post<T>(url, data, config),
  put: <T>(url: string, data?: RequestData, config?: AxiosRequestConfig) =>
    apiBase.put<T>(url, data, config),
  patch: <T>(url: string, data?: RequestData, config?: AxiosRequestConfig) =>
    apiBase.patch<T>(url, data, config),
  delete: <T>(url: string, config?: AxiosRequestConfig) =>
    apiBase.delete<T>(url, config),
};
