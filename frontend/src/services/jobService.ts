import api from '@/lib/api';
import { ApiResponse, PaginatedResponse, Job, JobStats } from '@/types/api';

export const jobService = {
  // Public endpoints
  getAll: async (params?: {
    search?: string;
    category_id?: number | string;
    type?: string;
    status?: string;
    sort_by?: string;
    sort_order?: string;
    per_page?: number;
    page?: number;
  }) => {
    const response = await api.get<ApiResponse<PaginatedResponse<Job>>>('/jobs', { params });
    return response.data.data;
  },

  getById: async (id: number) => {
    const response = await api.get<ApiResponse<Job>>(`/jobs/${id}`);
    return response.data.data;
  },

  // Admin endpoints
  getStats: async () => {
    const response = await api.get<ApiResponse<JobStats>>('/admin/jobs/stats');
    return response.data.data;
  },

  create: async (data: FormData | Partial<Job>) => {
    const response = await api.post<ApiResponse<Job>>('/admin/jobs', data, {
      headers: data instanceof FormData ? { 'Content-Type': 'multipart/form-data' } : {},
    });
    return response.data.data;
  },

  update: async (id: number, data: FormData | Partial<Job>) => {
    if (data instanceof FormData) {
      data.append('_method', 'PUT');
      const response = await api.post<ApiResponse<Job>>(`/admin/jobs/${id}`, data, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return response.data.data;
    } else {
      const response = await api.put<ApiResponse<Job>>(`/admin/jobs/${id}`, data);
      return response.data.data;
    }
  },

  delete: async (id: number) => {
    const response = await api.delete<ApiResponse<null>>(`/admin/jobs/${id}`);
    return response.data;
  },
};
