import api from './api';
import type { Incident, ApiResponse } from '../types';

export const incidentService = {
  async getAll(): Promise<ApiResponse<Incident[]>> {
    const response = await api.get('/incidents');
    return response.data;
  },

  async getById(id: string): Promise<ApiResponse<Incident>> {
    const response = await api.get(`/incidents/${id}`);
    return response.data;
  },

  async create(incidentData: Omit<Incident, '_id' | 'createdAt' | 'updatedAt' | 'mttr'>): Promise<ApiResponse<Incident>> {
    const response = await api.post('/incidents', incidentData);
    return response.data;
  },

  async update(id: string, incidentData: Partial<Incident>): Promise<ApiResponse<Incident>> {
    const response = await api.put(`/incidents/${id}`, incidentData);
    return response.data;
  },

  async delete(id: string): Promise<ApiResponse<{ message: string }>> {
    const response = await api.delete(`/incidents/${id}`);
    return response.data;
  },

  async getAnalytics(): Promise<any> {
    const response = await api.get('/incidents/analytics');
    return response.data;
  },
};