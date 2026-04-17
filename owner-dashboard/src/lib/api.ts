import axios, { AxiosInstance, AxiosRequestConfig, InternalAxiosRequestConfig } from 'axios';

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api/v1';

// ─── Token Storage Helpers ────────────────────────────────────────────────────

export const tokenStorage = {
  getAccessToken(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem('accessToken');
  },
  getRefreshToken(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem('refreshToken');
  },
  setTokens(accessToken: string, refreshToken: string): void {
    if (typeof window === 'undefined') return;
    localStorage.setItem('accessToken', accessToken);
    localStorage.setItem('refreshToken', refreshToken);
  },
  clearTokens(): void {
    if (typeof window === 'undefined') return;
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
  },
  getUser(): object | null {
    if (typeof window === 'undefined') return null;
    const raw = localStorage.getItem('user');
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch {
      return null;
    }
  },
  setUser(user: object): void {
    if (typeof window === 'undefined') return;
    localStorage.setItem('user', JSON.stringify(user));
  },
};

// ─── Axios Instance ───────────────────────────────────────────────────────────

const api: AxiosInstance = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

// Track if we're already refreshing to prevent loops
let isRefreshing = false;
let failedQueue: Array<{
  resolve: (value: string) => void;
  reject: (error: unknown) => void;
}> = [];

function processQueue(error: unknown, token: string | null = null): void {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else if (token) {
      prom.resolve(token);
    }
  });
  failedQueue = [];
}

// ─── Request Interceptor ──────────────────────────────────────────────────────

api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = tokenStorage.getAccessToken();
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ─── Response Interceptor ─────────────────────────────────────────────────────

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config as AxiosRequestConfig & { _retry?: boolean };

    if (error.response?.status === 401 && !originalRequest._retry) {
      const refreshToken = tokenStorage.getRefreshToken();

      // No refresh token — clear and redirect
      if (!refreshToken) {
        tokenStorage.clearTokens();
        if (typeof window !== 'undefined') {
          window.location.href = '/login';
        }
        return Promise.reject(error);
      }

      if (isRefreshing) {
        // Queue the request until the refresh completes
        return new Promise<string>((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            if (originalRequest.headers) {
              (originalRequest.headers as Record<string, string>).Authorization = `Bearer ${token}`;
            }
            return api(originalRequest);
          })
          .catch((err) => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const response = await axios.post(`${BASE_URL}/auth/refresh`, { refreshToken }, { headers: { 'Content-Type': 'application/json' } });
        const { accessToken, refreshToken: newRefreshToken } = response.data;
        tokenStorage.setTokens(accessToken, newRefreshToken || refreshToken);
        processQueue(null, accessToken);

        if (originalRequest.headers) {
          (originalRequest.headers as Record<string, string>).Authorization = `Bearer ${accessToken}`;
        }
        return api(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        tokenStorage.clearTokens();
        if (typeof window !== 'undefined') {
          window.location.href = '/login';
        }
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

// ─── Auth Endpoints ───────────────────────────────────────────────────────────

export const authApi = {
  login: (email: string, password: string) =>
    api.post('/auth/login', { email, password }),

  register: (payload: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    role: string;
    tenantId?: string;
  }) => api.post('/auth/register', payload),

  refresh: (refreshToken: string) =>
    api.post('/auth/refresh', { refreshToken }),

  logout: () => api.post('/auth/logout'),
};

// ─── Locations Endpoints ──────────────────────────────────────────────────────

export const locationsApi = {
  list: () => api.get('/locations'),
  get: (id: string) => api.get(`/locations/${id}`),
  create: (payload: object) => api.post('/locations', payload),
  update: (id: string, payload: object) => api.patch(`/locations/${id}`, payload),
  deactivate: (id: string) => api.patch(`/locations/${id}/deactivate`),
  activate: (id: string) => api.patch(`/locations/${id}/activate`),
};

// ─── Services Endpoints ───────────────────────────────────────────────────────

export const servicesApi = {
  listWash: () => api.get('/services/wash'),
  getWash: (id: string) => api.get(`/services/wash/${id}`),
  createWash: (payload: object) => api.post('/services/wash', payload),
  updateWash: (id: string, payload: object) => api.patch(`/services/wash/${id}`, payload),
  toggleWash: (id: string, isActive: boolean) =>
    api.patch(`/services/wash/${id}/toggle`, { isActive }),

  assignToLocation: (payload: object) => api.post('/services/location-service', payload),
  getForLocation: (locationId: string) => api.get(`/services/location/${locationId}`),
  toggleLocationService: (locationId: string, washServiceId: string, isEnabled: boolean) =>
    api.patch(`/services/location/${locationId}/wash/${washServiceId}/toggle`, { isEnabled }),
};

// ─── Users Endpoints ──────────────────────────────────────────────────────────

export const usersApi = {
  me: () => api.get('/users/me'),
  updateMe: (payload: object) => api.patch('/users/me', payload),
  listByTenant: (tenantId: string) => api.get(`/users/tenant/${tenantId}`),
};

// ─── Tenants Endpoints ────────────────────────────────────────────────────────

export const tenantsApi = {
  me: () => api.get('/tenants/me'),
  update: (id: string, payload: object) => api.patch(`/tenants/${id}`, payload),
};

// ─── Analytics Endpoints ─────────────────────────────────────────────────────

export const analyticsApi = {
  getRevenueOverview: (startDate: string, endDate: string) =>
    api.get('/analytics/revenue/overview', { params: { startDate, endDate } }),
  getRevenueByPeriod: (startDate: string, endDate: string, groupBy: string = 'day') =>
    api.get('/analytics/revenue/by-period', { params: { startDate, endDate, groupBy } }),
  getRevenueByLocation: (startDate: string, endDate: string) =>
    api.get('/analytics/revenue/by-location', { params: { startDate, endDate } }),
  getRevenueByService: (startDate: string, endDate: string) =>
    api.get('/analytics/revenue/by-service', { params: { startDate, endDate } }),
  getRevenueByStaff: (startDate: string, endDate: string) =>
    api.get('/analytics/revenue/by-staff', { params: { startDate, endDate } }),
  getPaymentMethodBreakdown: (startDate: string, endDate: string) =>
    api.get('/analytics/revenue/by-payment-method', { params: { startDate, endDate } }),
  getBookingStats: (startDate: string, endDate: string) =>
    api.get('/analytics/bookings/stats', { params: { startDate, endDate } }),
  getCarsWashed: (startDate: string, endDate: string, groupBy: string = 'day', locationId?: string) =>
    api.get('/analytics/bookings/cars-washed', { params: { startDate, endDate, groupBy, locationId } }),
  getPeakHours: (startDate: string, endDate: string) =>
    api.get('/analytics/bookings/peak-hours', { params: { startDate, endDate } }),
  getStaffPerformance: (startDate: string, endDate: string) =>
    api.get('/analytics/staff/performance', { params: { startDate, endDate } }),
  getCustomerRetention: (startDate: string, endDate: string) =>
    api.get('/analytics/customers/retention', { params: { startDate, endDate } }),
  getLoyaltyEffectiveness: (startDate: string, endDate: string) =>
    api.get('/analytics/loyalty/effectiveness', { params: { startDate, endDate } }),
  getTransactions: (params: { page?: number; limit?: number; status?: string; provider?: string; startDate?: string; endDate?: string }) =>
    api.get('/analytics/transactions', { params }),
  getProfitLoss: (startDate: string, endDate: string) =>
    api.get('/analytics/profit-loss', { params: { startDate, endDate } }),
};

// ─── Loyalty Endpoints ───────────────────────────────────────────────────────

export const loyaltyApi = {
  getConfig: () => api.get('/loyalty/config'),
  updateConfig: (payload: object) => api.put('/loyalty/config', payload),
  addCampaign: (payload: object) => api.post('/loyalty/config/campaigns', payload),
  updateCampaign: (id: string, payload: object) => api.patch(`/loyalty/config/campaigns/${id}`, payload),
  deleteCampaign: (id: string) => api.delete(`/loyalty/config/campaigns/${id}`),
  adjustPoints: (payload: object) => api.post('/loyalty/adjust', payload),
  getCustomers: () => api.get('/loyalty/customers'),
};

export default api;
