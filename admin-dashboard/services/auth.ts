import { api } from './api';
import type { AdminUser } from '@/types';

export async function login(email: string, password: string): Promise<AdminUser> {
  const data = await api.post<{ accessToken: string; user: AdminUser }>('/auth/login', {
    email,
    password,
  });
  localStorage.setItem('admin_token', data.accessToken);
  return data.user;
}

export function logout() {
  localStorage.removeItem('admin_token');
  window.location.href = '/login';
}

export async function getCurrentUser(): Promise<AdminUser | null> {
  try {
    return await api.get<AdminUser>('/auth/me');
  } catch {
    return null;
  }
}

export function isAuthenticated(): boolean {
  if (typeof window === 'undefined') return false;
  return !!localStorage.getItem('admin_token');
}
