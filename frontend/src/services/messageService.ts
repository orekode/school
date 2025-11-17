import api from '@/lib/api';
import { ApiResponse, PaginatedResponse, Message, MessageStats } from '@/types/api';

export const messageService = {
  // Public endpoint
  create: async (data: {
    name: string;
    email: string;
    phone?: string;
    subject: string;
    message: string;
  }) => {
    const response = await api.post<ApiResponse<Message>>('/messages', data);
    return response.data.data;
  },

  // Admin endpoints
  getAll: async (params?: { page?: number; per_page?: number; is_read?: boolean }) => {
    const response = await api.get<ApiResponse<PaginatedResponse<Message>>>('/admin/messages', { params });
    return response.data.data;
  },

  getStats: async () => {
    const response = await api.get<ApiResponse<MessageStats>>('/admin/messages/stats');
    return response.data.data;
  },

  getById: async (id: number) => {
    const response = await api.get<ApiResponse<Message>>(`/admin/messages/${id}`);
    return response.data.data;
  },

  reply: async (id: number, reply: string) => {
    const response = await api.post<ApiResponse<Message>>(`/admin/messages/${id}/reply`, { reply });
    return response.data.data;
  },

  toggleRead: async (id: number) => {
    const response = await api.post<ApiResponse<Message>>(`/admin/messages/${id}/toggle-read`);
    return response.data.data;
  },

  delete: async (id: number) => {
    const response = await api.delete<ApiResponse<null>>(`/admin/messages/${id}`);
    return response.data;
  },
};
