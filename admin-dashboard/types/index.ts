export interface Tenant {
  id: string;
  name: string;
  ownerName: string;
  email: string;
  phone?: string;
  plan: 'free' | 'starter' | 'professional' | 'enterprise';
  status: 'active' | 'suspended' | 'pending';
  locationsCount: number;
  staffCount: number;
  totalBookings: number;
  totalRevenue: number;
  createdAt: string;
  address?: string;
}

export interface AdminUser {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'super_admin';
}

export interface DashboardStats {
  totalTenants: number;
  activeTenants: number;
  pendingApproval: number;
  totalBookings: number;
  monthlyRevenue: number;
  growthRate: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
