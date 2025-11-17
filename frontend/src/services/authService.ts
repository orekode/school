import api from '@/lib/api';
import { ApiResponse, User } from '@/types/api';

export const authService = {
  // Get current user profile
  getProfile: async () => {
    const response = await api.get<ApiResponse<User>>('/me');
    return response.data.data;
  },

  // Update profile
  updateProfile: async (data: {
    name?: string;
    email?: string;
    phone?: string;
  }) => {
    const response = await api.put<ApiResponse<User>>('/profile', data);
    return response.data.data;
  },

  // Change password
  changePassword: async (data: {
    current_password: string;
    new_password: string;
    new_password_confirmation: string;
  }) => {
    const response = await api.post<ApiResponse<{ message: string }>>('/change-password', data);
    return response.data;
  },

  // Logout
  logout: async () => {
    const response = await api.post<ApiResponse<{ message: string }>>('/logout');
    return response.data;
  },
};
