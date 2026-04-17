// ─── Auth & User ─────────────────────────────────────────────────────────────

export type UserRole = 'CUSTOMER' | 'STAFF' | 'MANAGER' | 'OWNER' | 'SAAS_ADMIN';

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  tenantId: string;
  isActive?: boolean;
  locationId?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface LoginResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterPayload {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  tenantId?: string;
}

// ─── Tenant ───────────────────────────────────────────────────────────────────

export interface Tenant {
  id: string;
  name: string;
  description?: string;
  email?: string;
  phone?: string;
  address?: string;
  website?: string;
  logo?: string;
  primaryColor?: string;
  supportEmail?: string;
  supportPhone?: string;
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface UpdateTenantPayload {
  name?: string;
  description?: string;
  email?: string;
  phone?: string;
  address?: string;
  website?: string;
  logo?: string;
  primaryColor?: string;
  supportEmail?: string;
  supportPhone?: string;
}

// ─── Locations ────────────────────────────────────────────────────────────────

export interface OperatingHours {
  openTime: string;   // e.g. "08:00"
  closeTime: string;  // e.g. "20:00"
}

export interface Location {
  id: string;
  name: string;
  address: string;
  city: string;
  phone?: string;
  openTime?: string;
  closeTime?: string;
  dailyCapacity?: number;
  isActive: boolean;
  tenantId: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateLocationPayload {
  name: string;
  address: string;
  city: string;
  phone?: string;
  openTime?: string;
  closeTime?: string;
  dailyCapacity?: number;
  isActive?: boolean;
}

export interface UpdateLocationPayload extends Partial<CreateLocationPayload> {}

// ─── Services (Wash Types) ────────────────────────────────────────────────────

export interface WashService {
  id: string;
  name: string;
  description?: string;
  basePrice: number;
  duration: number; // minutes
  isActive: boolean;
  tenantId?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateWashServicePayload {
  name: string;
  description?: string;
  basePrice: number;
  duration: number;
  isActive?: boolean;
}

export interface UpdateWashServicePayload extends Partial<CreateWashServicePayload> {}

export interface LocationService {
  id: string;
  locationId: string;
  washServiceId: string;
  isEnabled: boolean;
  price?: number; // override price per location
  washService?: WashService;
  location?: Location;
}

// ─── Employees ────────────────────────────────────────────────────────────────

export interface Employee extends User {
  location?: Location;
}

export interface CreateEmployeePayload {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  role: 'STAFF' | 'MANAGER';
  tenantId: string;
  locationId?: string;
}

export interface UpdateEmployeePayload {
  firstName?: string;
  lastName?: string;
  role?: 'STAFF' | 'MANAGER';
  locationId?: string | null;
  isActive?: boolean;
}

// ─── Loyalty ─────────────────────────────────────────────────────────────────

export type LoyaltyTier = 'bronze' | 'silver' | 'gold' | 'platinum';

export interface TierThresholds {
  silver: number;
  gold: number;
  platinum: number;
}

export interface RedemptionRules {
  pointsPerCurrencyDiscount: number;
  maxRedemptionPercentage: number;
  minimumPointsToRedeem: number;
}

export interface LoyaltyCampaign {
  id: string;
  name: string;
  multiplier: number;
  startDate: string;
  endDate: string;
  washServiceIds: string[] | null;
  isActive: boolean;
}

export interface LoyaltyConfig {
  id: string;
  tenantId: string;
  isEnabled: boolean;
  pointsPerCurrencyUnit: number;
  pointsPerWashTypeOverrides: Record<string, number>;
  tierThresholds: TierThresholds;
  redemptionRules: RedemptionRules;
  activeCampaigns: LoyaltyCampaign[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateCampaignPayload {
  name: string;
  multiplier: number;
  startDate: string;
  endDate: string;
  washServiceIds?: string[];
  isActive?: boolean;
}

// ─── Analytics ───────────────────────────────────────────────────────────────

export interface RevenueOverview {
  totalRevenue: number;
  totalBookings: number;
  avgRevenuePerCar: number;
  totalTips: number;
  totalDiscounts: number;
  revenueChange: number;
  bookingsChange: number;
}

export interface TimeSeriesPoint {
  period: string;
  revenue: number;
  bookings: number;
}

export interface CarsWashedPoint {
  period: string;
  count: number;
}

export interface LocationRevenue {
  locationId: string;
  locationName: string;
  revenue: number;
  bookings: number;
  avgPerCar: number;
}

export interface ServiceRevenue {
  serviceId: string;
  serviceName: string;
  revenue: number;
  bookings: number;
  percentage: number;
}

export interface StaffRevenue {
  staffId: string;
  staffName: string;
  revenue: number;
  bookings: number;
  tips: number;
}

export interface PaymentMethodData {
  method: string;
  count: number;
  totalAmount: number;
  percentage: number;
}

export interface BookingStatsData {
  byStatus: { status: string; count: number }[];
  total: number;
  completionRate: number;
}

export interface PeakHourData {
  hour: number;
  count: number;
}

export interface StaffPerformanceData {
  staffId: string;
  name: string;
  bookingsCompleted: number;
  avgTimeMinutes: number;
  totalRevenue: number;
  avgRating: number | null;
}

export interface RetentionData {
  month: string;
  newCustomers: number;
  returningCustomers: number;
  retentionRate: number;
}

export interface LoyaltyEffectivenessData {
  totalEarned: number;
  totalRedeemed: number;
  redemptionRate: number;
  tierDistribution: { tier: string; count: number }[];
  pointsOverTime: { month: string; earned: number; redeemed: number }[];
}

export interface TransactionLogItem {
  id: string;
  bookingId: string;
  amount: number;
  currency: string;
  provider: string;
  status: string;
  createdAt: string;
  customerName?: string;
}

export interface ProfitLossData {
  revenue: number;
  staffCosts: number;
  tips: number;
  discounts: number;
  netProfit: number;
}

// ─── API Response Wrappers ────────────────────────────────────────────────────

export interface ApiError {
  message: string;
  statusCode: number;
  error?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
}

// ─── UI State ─────────────────────────────────────────────────────────────────

export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface Toast {
  id: string;
  type: ToastType;
  title: string;
  message?: string;
}
