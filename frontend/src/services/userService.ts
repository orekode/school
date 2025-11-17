import api from '@/lib/api';
import { ApiResponse, PaginatedResponse, User, UserStats } from '@/types/api';

export const userService = {
  // Admin endpoints
  getAll: async (params?: {
    page?: number;
    per_page?: number;
    role?: string;
    status?: string;
    search?: string;
  }) => {
    const response = await api.get<ApiResponse<PaginatedResponse<User>>>('/admin/users', { params });
    return response.data.data;
  },

  getStats: async () => {
    const response = await api.get<ApiResponse<UserStats>>('/admin/users/stats');
    return response.data.data;
  },

  getById: async (id: number) => {
    const response = await api.get<ApiResponse<User>>(`/admin/users/${id}`);
    return response.data.data;
  },

  updateStatus: async (id: number, status: string) => {
    const response = await api.put<ApiResponse<User>>(`/admin/users/${id}/status`, { status });
    return response.data.data;
  },

  updateRole: async (id: number, role: string) => {
    const response = await api.put<ApiResponse<User>>(`/admin/users/${id}/role`, { role });
    return response.data.data;
  },

  delete: async (id: number) => {
    const response = await api.delete<ApiResponse<null>>(`/admin/users/${id}`);
    return response.data;
  },
};
