import api from '@/lib/api';
import { ApiResponse, DashboardStats } from '@/types/api';

export const dashboardService = {
  getStats: async () => {
    const response = await api.get<ApiResponse<DashboardStats>>('/admin/dashboard/stats');
    return response.data.data;
  },
};
