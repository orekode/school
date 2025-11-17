import api from '@/lib/api';
import { ApiResponse, Category } from '@/types/api';

export const categoryService = {
  // Public endpoints
  getAll: async (params?: {
    type?: 'job' | 'service' | 'tutorial';
    active?: boolean;
  }) => {
    const response = await api.get<ApiResponse<Category[]> & { count: number }>('/categories', { params });
    return {
      data: response.data.data,
      count: response.data.count || response.data.data.length
    };
  },

  getById: async (id: number) => {
    const response = await api.get<ApiResponse<Category>>(`/categories/${id}`);
    return response.data.data;
  },

  // Admin endpoints
  create: async (data: Partial<Category>) => {
    const response = await api.post<ApiResponse<Category>>('/admin/categories', data);
    return response.data.data;
  },

  update: async (id: number, data: Partial<Category>) => {
    const response = await api.put<ApiResponse<Category>>(`/admin/categories/${id}`, data);
    return response.data.data;
  },

  delete: async (id: number) => {
    const response = await api.delete<ApiResponse<null>>(`/admin/categories/${id}`);
    return response.data;
  },
};
