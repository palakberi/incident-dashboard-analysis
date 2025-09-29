import api from './api';
import type { Service, ApiResponse } from '../types';

export const serviceService = {
  async getAll(): Promise<ApiResponse<Service[]>> {
    const response = await api.get('/services');
    return response.data;
  },

  async getById(id: string): Promise<ApiResponse<Service>> {
    const response = await api.get(`/services/${id}`);
    return response.data;
  },

  async create(serviceData: Omit<Service, '_id' | 'createdAt' | 'updatedAt'>): Promise<ApiResponse<Service>> {
    const response = await api.post('/services', serviceData);
    return response.data;
  },

  async update(id: string, serviceData: Partial<Service>): Promise<ApiResponse<Service>> {
    const response = await api.put(`/services/${id}`, serviceData);
    return response.data;
  },

  async delete(id: string): Promise<ApiResponse<{ message: string }>> {
    const response = await api.delete(`/services/${id}`);
    return response.data;
  },
};