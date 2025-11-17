import api from '@/lib/api';
import { ApiResponse, PaginatedResponse, Enrollment, EnrollmentStats } from '@/types/api';

export const enrollmentService = {
  // Student endpoints
  getMyEnrollments: async () => {
    const response = await api.get<ApiResponse<Enrollment[]>>('/enrollments');
    return response.data.data;
  },

  getById: async (id: number) => {
    const response = await api.get<ApiResponse<Enrollment>>(`/enrollments/${id}`);
    return response.data.data;
  },

  create: async (data: {
    tutorial_id: number;
    current_education?: string;
    experience?: string;
    learning_goals?: string;
    payment_method: string;
  }) => {
    const response = await api.post<ApiResponse<Enrollment>>('/enrollments', data);
    return response.data.data;
  },

  updateProgress: async (
    id: number,
    data: {
      lesson_id?: string;
      quiz_score?: { quiz: string; score: number; date: string };
      time_spent_minutes?: number;
    }
  ) => {
    const response = await api.put<ApiResponse<Enrollment>>(`/enrollments/${id}/progress`, data);
    return response.data.data;
  },

  cancel: async (id: number) => {
    const response = await api.post<ApiResponse<Enrollment>>(`/enrollments/${id}/cancel`);
    return response.data.data;
  },

  // Admin endpoints
  getStats: async () => {
    const response = await api.get<ApiResponse<EnrollmentStats>>('/admin/enrollments/stats');
    return response.data.data;
  },

  getAll: async (params?: { page?: number; per_page?: number }) => {
    const response = await api.get<ApiResponse<PaginatedResponse<Enrollment>>>('/admin/enrollments', { params });
    return response.data.data;
  },
};
