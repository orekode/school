import api from '@/lib/api';
import { ApiResponse, PaginatedResponse, Tutorial, TutorialStats } from '@/types/api';

export const tutorialService = {
  // Public endpoints
  getAll: async (params?: {
    search?: string;
    category?: string;
    category_id?: number | string;
    level?: string;
    status?: string;
    sort_by?: string;
    sort_order?: string;
    per_page?: number;
    page?: number;
  }) => {
    const response = await api.get<ApiResponse<PaginatedResponse<Tutorial>>>('/tutorials', { params });
    return response.data.data;
  },

  getById: async (id: number) => {
    const response = await api.get<ApiResponse<Tutorial>>(`/tutorials/${id}`);
    return response.data.data;
  },

  // Admin endpoints
  getStats: async () => {
    const response = await api.get<ApiResponse<TutorialStats>>('/admin/tutorials/stats');
    return response.data.data;
  },

  create: async (data: FormData | Partial<Tutorial>) => {
    const response = await api.post<ApiResponse<Tutorial>>('/admin/tutorials', data, {
      headers: data instanceof FormData ? { 'Content-Type': 'multipart/form-data' } : {},
    });
    return response.data.data;
  },

  update: async (id: number, data: FormData | Partial<Tutorial>) => {
    // Laravel doesn't support PUT with FormData, so we use POST with _method override
    if (data instanceof FormData) {
      data.append('_method', 'PUT');
      const response = await api.post<ApiResponse<Tutorial>>(`/admin/tutorials/${id}`, data, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return response.data.data;
    } else {
      const response = await api.put<ApiResponse<Tutorial>>(`/admin/tutorials/${id}`, data);
      return response.data.data;
    }
  },

  delete: async (id: number) => {
    const response = await api.delete<ApiResponse<null>>(`/admin/tutorials/${id}`);
    return response.data;
  },
};
