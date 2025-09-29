export interface User {
  id: string;
  name: string;
  email: string;
  role: 'user' | 'admin' | 'manager';
  department: 'IT' | 'HR' | 'Finance' | 'Operations' | 'Security' | 'Other';
  phone?: string;
  isActive: boolean;
  lastLogin?: Date;
  createdAt: Date;
}

export interface Service {
  _id: string;
  name: string;
  description?: string;
  category: 'Web Service' | 'Database' | 'API' | 'Infrastructure' | 'Application' | 'Network' | 'Other';
  status: 'active' | 'inactive' | 'maintenance';
  owner: string;
  department: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  healthCheckUrl?: string;
  documentation?: string;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface Incident {
  _id: string;
  title: string;
  description: string;
  status: 'open' | 'investigating' | 'identified' | 'monitoring' | 'resolved';
  priority: 'low' | 'medium' | 'high' | 'critical';
  serviceId: string;
  serviceName: string;
  assignedTo?: string;
  createdBy: string;
  startedAt: Date;
  resolvedAt?: Date;
  impact: 'minor' | 'major' | 'outage';
  mttr?: number;
  tags: string[];
  publicVisible: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  token: string;
  user: User;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  count?: number;
}