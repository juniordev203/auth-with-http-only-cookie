import axios from 'axios';
import type { AxiosInstance, AxiosError, InternalAxiosRequestConfig, AxiosResponse } from 'axios';

export interface ApiResponse<T = any> {
  success: boolean;
  data: T;
  message?: string;
  timestamp: string;
}

export interface ApiErrorResponse {
  success: false;
  error: {
    message: string;
    statusCode: number;
    code?: string;
  };
  timestamp: string;
}

export class ApiError extends Error {
  statusCode: number;
  code?: string;
  timestamp: string;

  constructor(error: ApiErrorResponse['error'], timestamp: string) {
    super(error.message);
    this.name = 'ApiError';
    this.statusCode = error.statusCode;
    this.code = error.code;
    this.timestamp = timestamp;
  }
}

const api: AxiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000',
  timeout: 10000,
  withCredentials: true, // Important for HttpOnly cookies
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    return config;
  },
  (error: AxiosError) => {
    return Promise.reject(error);
  },
);

api.interceptors.response.use(
  (response: AxiosResponse<ApiResponse>): AxiosResponse<ApiResponse> => {
    const apiResponse = response.data;

    if (apiResponse.success && apiResponse.data !== undefined) {
      return { ...response, data: apiResponse.data };
    }

    return { ...response, data: response.data };
  },
  (error: AxiosError<ApiErrorResponse>) => {
    if (!error.response) {
      const networkError: ApiError = new ApiError(
        {
          message: error.message || 'Network error. Please check your connection.',
          statusCode: 0,
        },
        new Date().toISOString(),
      );
      return Promise.reject(networkError);
    }

    const errorResponse = error.response.data;

    if (errorResponse && errorResponse.success === false && errorResponse.error) {
      const apiError = new ApiError(
        errorResponse.error,
        errorResponse.timestamp,
      );
      return Promise.reject(apiError);
    }

    const fallbackError: ApiError = new ApiError(
      {
        message: error.message || 'An error occurred',
        statusCode: error.response.status,
      },
      new Date().toISOString(),
    );
    return Promise.reject(fallbackError);
  },
);

export default api;
