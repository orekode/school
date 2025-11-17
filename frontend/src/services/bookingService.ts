import api from '@/lib/api';
import { ApiResponse, PaginatedResponse, Booking, BookingStats } from '@/types/api';

export const bookingService = {
  // Student endpoints
  getMyBookings: async () => {
    const response = await api.get<ApiResponse<Booking[]>>('/bookings');
    return response.data.data;
  },

  getById: async (id: number) => {
    const response = await api.get<ApiResponse<Booking>>(`/bookings/${id}`);
    return response.data.data;
  },

  create: async (data: {
    service_id: number;
    booking_date: string;
    time_slot: string;
    requirements?: string;
    urgency?: string;
    payment_method: string;
  }) => {
    const response = await api.post<ApiResponse<Booking>>('/bookings', data);
    return response.data.data;
  },

  update: async (id: number, data: Partial<Booking>) => {
    const response = await api.put<ApiResponse<Booking>>(`/bookings/${id}`, data);
    return response.data.data;
  },

  cancel: async (id: number) => {
    const response = await api.post<ApiResponse<Booking>>(`/bookings/${id}/cancel`);
    return response.data.data;
  },

  // Admin endpoints
  getStats: async () => {
    const response = await api.get<ApiResponse<BookingStats>>('/admin/bookings/stats');
    return response.data.data;
  },

  getAll: async (params?: { page?: number; per_page?: number }) => {
    const response = await api.get<ApiResponse<PaginatedResponse<Booking>>>('/admin/bookings', { params });
    return response.data.data;
  },

  complete: async (id: number) => {
    const response = await api.post<ApiResponse<Booking>>(`/admin/bookings/${id}/complete`);
    return response.data.data;
  },
};
