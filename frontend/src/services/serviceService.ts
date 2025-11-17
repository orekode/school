import api from '@/lib/api';
import { ApiResponse, PaginatedResponse, Service, ServiceStats } from '@/types/api';

export const serviceService = {
  // Public endpoints
  getAll: async (params?: {
    search?: string;
    category?: string;
    category_id?: number | string;
    status?: string;
    sort_by?: string;
    sort_order?: string;
    per_page?: number;
    page?: number;
  }) => {
    const response = await api.get<ApiResponse<PaginatedResponse<Service>>>('/services', { params });
    return response.data.data;
  },

  getById: async (id: number) => {
    const response = await api.get<ApiResponse<Service>>(`/services/${id}`);
    return response.data.data;
  },

  // Admin endpoints
  getStats: async () => {
    const response = await api.get<ApiResponse<ServiceStats>>('/admin/services/stats');
    return response.data.data;
  },

  create: async (data: FormData | Partial<Service>) => {
    const response = await api.post<ApiResponse<Service>>('/admin/services', data, {
      headers: data instanceof FormData ? { 'Content-Type': 'multipart/form-data' } : {},
    });
    return response.data.data;
  },

  update: async (id: number, data: FormData | Partial<Service>) => {
    if (data instanceof FormData) {
      data.append('_method', 'PUT');
      const response = await api.post<ApiResponse<Service>>(`/admin/services/${id}`, data, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return response.data.data;
    } else {
      const response = await api.put<ApiResponse<Service>>(`/admin/services/${id}`, data);
      return response.data.data;
    }
  },

  delete: async (id: number) => {
    const response = await api.delete<ApiResponse<null>>(`/admin/services/${id}`);
    return response.data;
  },
};
