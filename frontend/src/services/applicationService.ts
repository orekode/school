import api from '@/lib/api';
import { ApiResponse, PaginatedResponse, Application, ApplicationStats } from '@/types/api';

export const applicationService = {
  // Student endpoints
  getMyApplications: async () => {
    const response = await api.get<ApiResponse<Application[]>>('/applications');
    return response.data.data;
  },

  getById: async (id: number) => {
    const response = await api.get<ApiResponse<Application>>(`/applications/${id}`);
    return response.data.data;
  },

  create: async (formData: FormData) => {
    const response = await api.post<ApiResponse<Application>>('/applications', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data.data;
  },

  downloadResume: async (id: number) => {
    const response = await api.get(`/applications/${id}/resume`, {
      responseType: 'blob',
    });
    return response.data;
  },

  // Admin endpoints
  getStats: async () => {
    const response = await api.get<ApiResponse<ApplicationStats>>('/admin/applications/stats');
    return response.data.data;
  },

  getAll: async (params?: { page?: number; per_page?: number; status?: string }) => {
    const response = await api.get<ApiResponse<PaginatedResponse<Application>>>('/admin/applications', { params });
    return response.data.data;
  },

  updateStatus: async (id: number, data: { status: string; notes?: string }) => {
    const response = await api.put<ApiResponse<Application>>(`/admin/applications/${id}/status`, data);
    return response.data.data;
  },
};
