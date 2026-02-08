/**
 * API Client
 * 
 * Axios-based HTTP client with authentication and error handling.
 */

import axios, { type AxiosInstance, type AxiosError } from 'axios';
import type { 
  ApiResponse, 
  User, 
  Deployment, 
  DeploymentStatusResponse,
  LoginRequest,
  RegisterRequest,
  CreateDeploymentRequest,
  DeploymentActionRequest
} from '@/types';

// ============================================================================
// Axios Instance
// ============================================================================

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000,
});

// ============================================================================
// Request Interceptor - Add Auth Token
// ============================================================================

apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ============================================================================
// Response Interceptor - Handle Errors
// ============================================================================

apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError<ApiResponse>) => {
    const apiError = error.response?.data?.error;
    
    if (apiError) {
      // Handle specific error codes
      if (apiError.code === 'TOKEN_EXPIRED' || apiError.code === 'INVALID_TOKEN') {
        localStorage.removeItem('token');
        window.location.href = '/login';
      }
      
      throw new Error(apiError.message);
    }
    
    throw new Error(error.message || 'Network error');
  }
);

// ============================================================================
// Auth API
// ============================================================================

export const authApi = {
  login: async (data: LoginRequest): Promise<{ user: User; token: string }> => {
    const response = await apiClient.post<ApiResponse<{ user: User; token: string }>>(
      '/auth/login',
      data
    );
    return response.data.data!;
  },

  register: async (data: RegisterRequest): Promise<{ user: User; token: string }> => {
    const response = await apiClient.post<ApiResponse<{ user: User; token: string }>>(
      '/auth/register',
      data
    );
    return response.data.data!;
  },

  me: async (): Promise<User> => {
    const response = await apiClient.get<ApiResponse<User>>('/auth/me');
    return response.data.data!;
  },

  refresh: async (): Promise<{ token: string }> => {
    const response = await apiClient.post<ApiResponse<{ token: string }>>('/auth/refresh');
    return response.data.data!;
  },
};

// ============================================================================
// Deployments API
// ============================================================================

export const deploymentsApi = {
  list: async (page = 1, limit = 10): Promise<{ deployments: Deployment[]; meta: ApiResponse['meta'] }> => {
    const response = await apiClient.get<ApiResponse<Deployment[]>>(
      `/deployments?page=${page}&limit=${limit}`
    );
    return {
      deployments: response.data.data || [],
      meta: response.data.meta,
    };
  },

  get: async (id: string): Promise<Deployment> => {
    const response = await apiClient.get<ApiResponse<Deployment>>(`/deployments/${id}`);
    return response.data.data!;
  },

  create: async (data: CreateDeploymentRequest): Promise<Deployment> => {
    const response = await apiClient.post<ApiResponse<Deployment>>('/deployments', data);
    return response.data.data!;
  },

  getStatus: async (id: string): Promise<DeploymentStatusResponse> => {
    const response = await apiClient.get<ApiResponse<DeploymentStatusResponse>>(
      `/deployments/${id}/status`
    );
    return response.data.data!;
  },

  action: async (id: string, action: DeploymentActionRequest['action']): Promise<void> => {
    await apiClient.post<ApiResponse>(`/deployments/${id}/action`, { action });
  },

  getLogs: async (id: string, tail = 100): Promise<{ logs: string }> => {
    const response = await apiClient.get<ApiResponse<{ logs: string }>>(
      `/deployments/${id}/logs?tail=${tail}`
    );
    return response.data.data!;
  },

  getStats: async (id: string): Promise<{ status: string; cpu?: number; memory?: number }> => {
    const response = await apiClient.get<ApiResponse<{ status: string; cpu?: number; memory?: number }>>(
      `/deployments/${id}/stats`
    );
    return response.data.data!;
  },
};

// ============================================================================
// Health API
// ============================================================================

export const healthApi = {
  check: async (): Promise<{ status: string; version: string }> => {
    const response = await apiClient.get<ApiResponse<{ status: string; version: string }>>('/health');
    return response.data.data!;
  },
};

export default apiClient;
