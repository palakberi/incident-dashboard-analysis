import api from './api';
import type { AuthResponse, User } from '../types';

export const authService = {
  async login(email: string, password: string): Promise<AuthResponse> {
    const response = await api.post('/auth/login', { email, password });
    return response.data;
  },

  async register(userData: {
    name: string;
    email: string;
    password: string;
    role?: string;
    department: string;
    phone?: string;
  }): Promise<AuthResponse> {
    try {
      console.log('Attempting registration with:', { ...userData, password: '[HIDDEN]' });
      const response = await api.post('/auth/register', userData);
      console.log('Registration response:', response.data);
      return response.data;
    } catch (error) {
      console.error('Registration service error:', error);
      throw error;
    }
  },

  async getProfile(): Promise<{ success: boolean; user: User }> {
    const response = await api.get('/auth/me');
    return response.data;
  },

  async updateProfile(userData: {
    name?: string;
    phone?: string;
    department?: string;
  }): Promise<{ success: boolean; user: User }> {
    const response = await api.put('/auth/me', userData);
    return response.data;
  },

  async changePassword(currentPassword: string, newPassword: string): Promise<{ success: boolean; message: string }> {
    const response = await api.put('/auth/change-password', {
      currentPassword,
      newPassword,
    });
    return response.data;
  },

  logout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/login';
  },
};