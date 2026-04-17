import { api } from './api';
import type { Tenant, PaginatedResponse, DashboardStats } from '@/types';

export async function getTenants(params?: {
  page?: number;
  limit?: number;
  status?: string;
  search?: string;
}): Promise<PaginatedResponse<Tenant>> {
  const query = new URLSearchParams();
  if (params?.page) query.set('page', String(params.page));
  if (params?.limit) query.set('limit', String(params.limit));
  if (params?.status) query.set('status', params.status);
  if (params?.search) query.set('search', params.search);
  return api.get(`/admin/tenants?${query}`);
}

export async function getTenant(id: string): Promise<Tenant> {
  return api.get(`/admin/tenants/${id}`);
}

export async function approveTenant(id: string): Promise<Tenant> {
  return api.patch(`/admin/tenants/${id}/approve`);
}

export async function suspendTenant(id: string, reason: string): Promise<Tenant> {
  return api.patch(`/admin/tenants/${id}/suspend`, { reason });
}

export async function deleteTenant(id: string): Promise<void> {
  return api.delete(`/admin/tenants/${id}`);
}

export async function getDashboardStats(): Promise<DashboardStats> {
  return api.get('/admin/dashboard/stats');
}
