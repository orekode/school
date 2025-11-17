import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';
import api from '@/lib/api';
import type { User, AuthResponse, ApiResponse } from '@/types/api';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => Promise<void>;
  updateUser: (user: User) => void;
  isAuthenticated: boolean;
  isAdmin: boolean;
  isStudent: boolean;
}

interface RegisterData {
  name: string;
  email: string;
  password: string;
  password_confirmation: string;
  phone?: string;
  location?: string;
  role?: 'student' | 'instructor';
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // Load user from localStorage on mount
  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    const token = localStorage.getItem('auth_token');

    if (storedUser && token) {
      setUser(JSON.parse(storedUser));
    }
    setLoading(false);
  }, []);

  const login = async (email: string, password: string) => {
    try {
      // Get CSRF cookie first
      const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:8000';
      await axios.get(`${backendUrl}/sanctum/csrf-cookie`, {
        withCredentials: true,
      });

      const response = await api.post<ApiResponse<AuthResponse>>('/login', {
        email,
        password,
      });

      const { user: userData, token } = response.data.data;

      localStorage.setItem('auth_token', token);
      localStorage.setItem('user', JSON.stringify(userData));
      setUser(userData);
    } catch (error: any) {
      const message = error.response?.data?.message || 'Login failed';
      throw new Error(message);
    }
  };

  const register = async (data: RegisterData) => {
    try {
      // Get CSRF cookie first
      const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:8000';
      const result = await axios.get(`${backendUrl}/sanctum/csrf-cookie`, {
        withCredentials: true,
      });

      console.log("the result: ", result);
      console.log(data);

      const response = await api.post<ApiResponse<AuthResponse>>('/register', data);

      const { user: userData, token } = response.data.data;

      localStorage.setItem('auth_token', token);
      localStorage.setItem('user', JSON.stringify(userData));
      setUser(userData);
    } catch (error: any) {
      const message = error.response?.data?.message || 'Registration failed';
      const errors = error.response?.data?.errors;

      if (errors) {
        const firstError = Object.values(errors)[0] as string[];
        throw new Error(firstError[0]);
      }

      throw new Error(message);
    }
  };

  const logout = async () => {
    try {
      await api.post('/logout');
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      localStorage.removeItem('auth_token');
      localStorage.removeItem('user');
      setUser(null);
    }
  };

  const updateUser = (updatedUser: User) => {
    setUser(updatedUser);
    localStorage.setItem('user', JSON.stringify(updatedUser));
  };

  const value: AuthContextType = {
    user,
    loading,
    login,
    register,
    logout,
    updateUser,
    isAuthenticated: !!user,
    isAdmin: user?.role === 'admin',
    isStudent: user?.role === 'student',
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
