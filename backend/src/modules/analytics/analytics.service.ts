import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Booking, BookingStatus } from '../bookings/booking.entity';
import { PaymentTransaction } from '../payments/payment-transaction.entity';
import { Customer } from '../customers/customer.entity';
import { LoyaltyTransaction } from '../customers/loyalty-transaction.entity';
import { StaffProfile } from '../staff/staff-profile.entity';
import { Review } from '../bookings/review.entity';
import { GroupBy } from './dto/analytics-query.dto';

@Injectable()
export class AnalyticsService {
  constructor(
    @InjectRepository(Booking)
    private readonly bookingRepo: Repository<Booking>,
    @InjectRepository(PaymentTransaction)
    private readonly paymentRepo: Repository<PaymentTransaction>,
    @InjectRepository(Customer)
    private readonly customerRepo: Repository<Customer>,
    @InjectRepository(LoyaltyTransaction)
    private readonly loyaltyTxRepo: Repository<LoyaltyTransaction>,
    @InjectRepository(StaffProfile)
    private readonly staffRepo: Repository<StaffProfile>,
    @InjectRepository(Review)
    private readonly reviewRepo: Repository<Review>,
  ) {}

  // ── 1. Revenue Overview ────────────────────────────────────────────────

  async getRevenueOverview(tenantId: string, startDate: string, endDate: string) {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const periodMs = end.getTime() - start.getTime();
    const prevStart = new Date(start.getTime() - periodMs);
    const prevEnd = start;

    const current = await this.bookingRepo
      .createQueryBuilder('b')
      .select('COALESCE(SUM(b.totalAmount::numeric), 0)', 'revenue')
      .addSelect('COUNT(*)::int', 'bookings')
      .addSelect('COALESCE(SUM(b.tipAmount::numeric), 0)', 'tips')
      .addSelect('COALESCE(SUM(b.discountAmount::numeric), 0)', 'discounts')
      .where('b.tenantId = :tenantId', { tenantId })
      .andWhere('b.status = :status', { status: BookingStatus.COMPLETED })
      .andWhere('b.completedAt >= :start AND b.completedAt <= :end', { start, end })
      .getRawOne();

    const previous = await this.bookingRepo
      .createQueryBuilder('b')
      .select('COALESCE(SUM(b.totalAmount::numeric), 0)', 'revenue')
      .addSelect('COUNT(*)::int', 'bookings')
      .where('b.tenantId = :tenantId', { tenantId })
      .andWhere('b.status = :status', { status: BookingStatus.COMPLETED })
      .andWhere('b.completedAt >= :start AND b.completedAt <= :end', { start: prevStart, end: prevEnd })
      .getRawOne();

    const revenue = parseFloat(current.revenue);
    const bookings = parseInt(current.bookings);
    const prevRevenue = parseFloat(previous.revenue);
    const prevBookings = parseInt(previous.bookings);

    return {
      totalRevenue: revenue,
      totalBookings: bookings,
      avgRevenuePerCar: bookings > 0 ? Math.round((revenue / bookings) * 100) / 100 : 0,
      totalTips: parseFloat(current.tips),
      totalDiscounts: parseFloat(current.discounts),
      revenueChange: prevRevenue > 0 ? Math.round(((revenue - prevRevenue) / prevRevenue) * 100 * 10) / 10 : 0,
      bookingsChange: prevBookings > 0 ? Math.round(((bookings - prevBookings) / prevBookings) * 100 * 10) / 10 : 0,
    };
  }

  // ── 2. Revenue By Period ───────────────────────────────────────────────

  async getRevenueByPeriod(tenantId: string, startDate: string, endDate: string, groupBy: GroupBy = GroupBy.DAY) {
    const result = await this.bookingRepo
      .createQueryBuilder('b')
      .select(`DATE_TRUNC('${groupBy}', b.completedAt)`, 'period')
      .addSelect('COALESCE(SUM(b.totalAmount::numeric), 0)', 'revenue')
      .addSelect('COUNT(*)::int', 'bookings')
      .where('b.tenantId = :tenantId', { tenantId })
      .andWhere('b.status = :status', { status: BookingStatus.COMPLETED })
      .andWhere('b.completedAt >= :start AND b.completedAt <= :end', { start: new Date(startDate), end: new Date(endDate) })
      .groupBy('period')
      .orderBy('period', 'ASC')
      .getRawMany();

    return result.map((r) => ({
      period: r.period,
      revenue: parseFloat(r.revenue),
      bookings: parseInt(r.bookings),
    }));
  }

  // ── 3. Revenue By Location ─────────────────────────────────────────────

  async getRevenueByLocation(tenantId: string, startDate: string, endDate: string) {
    const result = await this.bookingRepo
      .createQueryBuilder('b')
      .leftJoin('b.location', 'l')
      .select('b.locationId', 'locationId')
      .addSelect('l.name', 'locationName')
      .addSelect('COALESCE(SUM(b.totalAmount::numeric), 0)', 'revenue')
      .addSelect('COUNT(*)::int', 'bookings')
      .where('b.tenantId = :tenantId', { tenantId })
      .andWhere('b.status = :status', { status: BookingStatus.COMPLETED })
      .andWhere('b.completedAt >= :start AND b.completedAt <= :end', { start: new Date(startDate), end: new Date(endDate) })
      .groupBy('b.locationId')
      .addGroupBy('l.name')
      .orderBy('revenue', 'DESC')
      .getRawMany();

    return result.map((r) => ({
      locationId: r.locationId,
      locationName: r.locationName,
      revenue: parseFloat(r.revenue),
      bookings: parseInt(r.bookings),
      avgPerCar: parseInt(r.bookings) > 0 ? Math.round((parseFloat(r.revenue) / parseInt(r.bookings)) * 100) / 100 : 0,
    }));
  }

  // ── 4. Revenue By Service ──────────────────────────────────────────────

  async getRevenueByService(tenantId: string, startDate: string, endDate: string) {
    const result = await this.bookingRepo
      .createQueryBuilder('b')
      .leftJoin('b.washService', 'ws')
      .select('b.washServiceId', 'serviceId')
      .addSelect('ws.name', 'serviceName')
      .addSelect('COALESCE(SUM(b.totalAmount::numeric), 0)', 'revenue')
      .addSelect('COUNT(*)::int', 'bookings')
      .where('b.tenantId = :tenantId', { tenantId })
      .andWhere('b.status = :status', { status: BookingStatus.COMPLETED })
      .andWhere('b.completedAt >= :start AND b.completedAt <= :end', { start: new Date(startDate), end: new Date(endDate) })
      .groupBy('b.washServiceId')
      .addGroupBy('ws.name')
      .orderBy('revenue', 'DESC')
      .getRawMany();

    const totalRevenue = result.reduce((sum, r) => sum + parseFloat(r.revenue), 0);

    return result.map((r) => ({
      serviceId: r.serviceId,
      serviceName: r.serviceName,
      revenue: parseFloat(r.revenue),
      bookings: parseInt(r.bookings),
      percentage: totalRevenue > 0 ? Math.round((parseFloat(r.revenue) / totalRevenue) * 1000) / 10 : 0,
    }));
  }

  // ── 5. Revenue By Staff ────────────────────────────────────────────────

  async getRevenueByStaff(tenantId: string, startDate: string, endDate: string) {
    const result = await this.bookingRepo
      .createQueryBuilder('b')
      .leftJoin('b.assignedStaff', 'u')
      .select('b.assignedStaffId', 'staffId')
      .addSelect("CONCAT(u.firstName, ' ', u.lastName)", 'staffName')
      .addSelect('COALESCE(SUM(b.totalAmount::numeric), 0)', 'revenue')
      .addSelect('COUNT(*)::int', 'bookings')
      .addSelect('COALESCE(SUM(b.tipAmount::numeric), 0)', 'tips')
      .where('b.tenantId = :tenantId', { tenantId })
      .andWhere('b.status = :status', { status: BookingStatus.COMPLETED })
      .andWhere('b.assignedStaffId IS NOT NULL')
      .andWhere('b.completedAt >= :start AND b.completedAt <= :end', { start: new Date(startDate), end: new Date(endDate) })
      .groupBy('b.assignedStaffId')
      .addGroupBy('u.firstName')
      .addGroupBy('u.lastName')
      .orderBy('revenue', 'DESC')
      .getRawMany();

    return result.map((r) => ({
      staffId: r.staffId,
      staffName: r.staffName,
      revenue: parseFloat(r.revenue),
      bookings: parseInt(r.bookings),
      tips: parseFloat(r.tips),
    }));
  }

  // ── 6. Payment Method Breakdown ────────────────────────────────────────

  async getPaymentMethodBreakdown(tenantId: string, startDate: string, endDate: string) {
    const result = await this.bookingRepo
      .createQueryBuilder('b')
      .select('b.paymentMethod', 'method')
      .addSelect('COUNT(*)::int', 'count')
      .addSelect('COALESCE(SUM(b.totalAmount::numeric), 0)', 'totalAmount')
      .where('b.tenantId = :tenantId', { tenantId })
      .andWhere('b.status = :status', { status: BookingStatus.COMPLETED })
      .andWhere('b.paymentMethod IS NOT NULL')
      .andWhere('b.completedAt >= :start AND b.completedAt <= :end', { start: new Date(startDate), end: new Date(endDate) })
      .groupBy('b.paymentMethod')
      .orderBy('count', 'DESC')
      .getRawMany();

    const total = result.reduce((sum, r) => sum + parseInt(r.count), 0);

    return result.map((r) => ({
      method: r.method,
      count: parseInt(r.count),
      totalAmount: parseFloat(r.totalAmount),
      percentage: total > 0 ? Math.round((parseInt(r.count) / total) * 1000) / 10 : 0,
    }));
  }

  // ── 7. Booking Stats ───────────────────────────────────────────────────

  async getBookingStats(tenantId: string, startDate: string, endDate: string) {
    const result = await this.bookingRepo
      .createQueryBuilder('b')
      .select('b.status', 'status')
      .addSelect('COUNT(*)::int', 'count')
      .where('b.tenantId = :tenantId', { tenantId })
      .andWhere('b.scheduledAt >= :start AND b.scheduledAt <= :end', { start: new Date(startDate), end: new Date(endDate) })
      .groupBy('b.status')
      .getRawMany();

    const total = result.reduce((sum, r) => sum + parseInt(r.count), 0);
    const completed = result.find((r) => r.status === BookingStatus.COMPLETED);
    const completedCount = completed ? parseInt(completed.count) : 0;

    return {
      byStatus: result.map((r) => ({
        status: r.status,
        count: parseInt(r.count),
      })),
      total,
      completionRate: total > 0 ? Math.round((completedCount / total) * 1000) / 10 : 0,
    };
  }

  // ── 8. Cars Washed By Period ───────────────────────────────────────────

  async getCarsWashedByPeriod(tenantId: string, startDate: string, endDate: string, groupBy: GroupBy = GroupBy.DAY, locationId?: string) {
    const qb = this.bookingRepo
      .createQueryBuilder('b')
      .select(`DATE_TRUNC('${groupBy}', b.completedAt)`, 'period')
      .addSelect('COUNT(*)::int', 'count')
      .where('b.tenantId = :tenantId', { tenantId })
      .andWhere('b.status = :status', { status: BookingStatus.COMPLETED })
      .andWhere('b.completedAt >= :start AND b.completedAt <= :end', { start: new Date(startDate), end: new Date(endDate) });

    if (locationId) {
      qb.andWhere('b.locationId = :locationId', { locationId });
    }

    const result = await qb
      .groupBy('period')
      .orderBy('period', 'ASC')
      .getRawMany();

    return result.map((r) => ({
      period: r.period,
      count: parseInt(r.count),
    }));
  }

  // ── 9. Peak Hours Analysis ─────────────────────────────────────────────

  async getPeakHoursAnalysis(tenantId: string, startDate: string, endDate: string) {
    const result = await this.bookingRepo
      .createQueryBuilder('b')
      .select('EXTRACT(HOUR FROM b.scheduledAt)::int', 'hour')
      .addSelect('COUNT(*)::int', 'count')
      .where('b.tenantId = :tenantId', { tenantId })
      .andWhere('b.status = :status', { status: BookingStatus.COMPLETED })
      .andWhere('b.completedAt >= :start AND b.completedAt <= :end', { start: new Date(startDate), end: new Date(endDate) })
      .groupBy('hour')
      .orderBy('hour', 'ASC')
      .getRawMany();

    return result.map((r) => ({
      hour: parseInt(r.hour),
      count: parseInt(r.count),
    }));
  }

  // ── 10. Staff Performance ──────────────────────────────────────────────

  async getStaffPerformance(tenantId: string, startDate: string, endDate: string) {
    const start = new Date(startDate);
    const end = new Date(endDate);

    const result = await this.bookingRepo
      .createQueryBuilder('b')
      .leftJoin('b.assignedStaff', 'u')
      .select('b.assignedStaffId', 'staffId')
      .addSelect("CONCAT(u.firstName, ' ', u.lastName)", 'name')
      .addSelect('COUNT(*)::int', 'bookingsCompleted')
      .addSelect('COALESCE(SUM(b.totalAmount::numeric), 0)', 'totalRevenue')
      .addSelect(
        `COALESCE(AVG(EXTRACT(EPOCH FROM (b.completedAt - b.startedAt)) / 60), 0)`,
        'avgTimeMinutes',
      )
      .where('b.tenantId = :tenantId', { tenantId })
      .andWhere('b.status = :status', { status: BookingStatus.COMPLETED })
      .andWhere('b.assignedStaffId IS NOT NULL')
      .andWhere('b.completedAt >= :start AND b.completedAt <= :end', { start, end })
      .groupBy('b.assignedStaffId')
      .addGroupBy('u.firstName')
      .addGroupBy('u.lastName')
      .orderBy('"bookingsCompleted"', 'DESC')
      .getRawMany();

    // Get average ratings from reviews
    const staffIds = result.map((r) => r.staffId).filter(Boolean);
    let ratingsMap: Record<string, number> = {};

    if (staffIds.length > 0) {
      const ratings = await this.reviewRepo
        .createQueryBuilder('r')
        .leftJoin('r.booking', 'b')
        .select('b.assignedStaffId', 'staffId')
        .addSelect('AVG(r.rating)', 'avgRating')
        .where('b.assignedStaffId IN (:...staffIds)', { staffIds })
        .andWhere('r.createdAt >= :start AND r.createdAt <= :end', { start, end })
        .groupBy('b.assignedStaffId')
        .getRawMany();

      ratingsMap = Object.fromEntries(ratings.map((r) => [r.staffId, parseFloat(r.avgRating)]));
    }

    return result.map((r) => ({
      staffId: r.staffId,
      name: r.name,
      bookingsCompleted: parseInt(r.bookingsCompleted),
      avgTimeMinutes: Math.round(parseFloat(r.avgTimeMinutes)),
      totalRevenue: parseFloat(r.totalRevenue),
      avgRating: ratingsMap[r.staffId] ? Math.round(ratingsMap[r.staffId] * 10) / 10 : null,
    }));
  }

  // ── 11. Customer Retention ─────────────────────────────────────────────

  async getCustomerRetention(tenantId: string, startDate: string, endDate: string) {
    // Get monthly booking counts with new vs returning classification
    const result = await this.bookingRepo.query(
      `
      WITH customer_first_booking AS (
        SELECT "customerId", MIN("completedAt") as first_booking
        FROM bookings
        WHERE "tenantId" = $1 AND status = 'completed'
        GROUP BY "customerId"
      ),
      monthly_bookings AS (
        SELECT
          DATE_TRUNC('month', b."completedAt") as month,
          b."customerId",
          CASE WHEN DATE_TRUNC('month', cfb.first_booking) = DATE_TRUNC('month', b."completedAt")
            THEN 'new' ELSE 'returning'
          END as customer_type
        FROM bookings b
        JOIN customer_first_booking cfb ON b."customerId" = cfb."customerId"
        WHERE b."tenantId" = $1
          AND b.status = 'completed'
          AND b."completedAt" >= $2
          AND b."completedAt" <= $3
      )
      SELECT
        month,
        COUNT(DISTINCT CASE WHEN customer_type = 'new' THEN "customerId" END)::int as "newCustomers",
        COUNT(DISTINCT CASE WHEN customer_type = 'returning' THEN "customerId" END)::int as "returningCustomers"
      FROM monthly_bookings
      GROUP BY month
      ORDER BY month ASC
      `,
      [tenantId, new Date(startDate), new Date(endDate)],
    );

    return result.map((r: any) => ({
      month: r.month,
      newCustomers: parseInt(r.newCustomers),
      returningCustomers: parseInt(r.returningCustomers),
      retentionRate:
        parseInt(r.newCustomers) + parseInt(r.returningCustomers) > 0
          ? Math.round(
              (parseInt(r.returningCustomers) /
                (parseInt(r.newCustomers) + parseInt(r.returningCustomers))) *
                1000,
            ) / 10
          : 0,
    }));
  }

  // ── 12. Loyalty Effectiveness ──────────────────────────────────────────

  async getLoyaltyEffectiveness(tenantId: string, startDate: string, endDate: string) {
    const start = new Date(startDate);
    const end = new Date(endDate);

    // Points totals
    const totals = await this.loyaltyTxRepo
      .createQueryBuilder('lt')
      .select(
        `COALESCE(SUM(CASE WHEN lt.type = 'earn' THEN lt.points ELSE 0 END), 0)`,
        'totalEarned',
      )
      .addSelect(
        `COALESCE(SUM(CASE WHEN lt.type = 'redeem' THEN ABS(lt.points) ELSE 0 END), 0)`,
        'totalRedeemed',
      )
      .where('lt.tenantId = :tenantId', { tenantId })
      .andWhere('lt.createdAt >= :start AND lt.createdAt <= :end', { start, end })
      .getRawOne();

    const totalEarned = parseInt(totals.totalEarned);
    const totalRedeemed = parseInt(totals.totalRedeemed);

    // Tier distribution
    const tierDist = await this.customerRepo
      .createQueryBuilder('c')
      .select('c.loyaltyTier', 'tier')
      .addSelect('COUNT(*)::int', 'count')
      .where('c.tenantId = :tenantId', { tenantId })
      .groupBy('c.loyaltyTier')
      .getRawMany();

    // Points over time (monthly)
    const pointsOverTime = await this.loyaltyTxRepo
      .createQueryBuilder('lt')
      .select("DATE_TRUNC('month', lt.createdAt)", 'month')
      .addSelect(
        `COALESCE(SUM(CASE WHEN lt.type = 'earn' THEN lt.points ELSE 0 END), 0)`,
        'earned',
      )
      .addSelect(
        `COALESCE(SUM(CASE WHEN lt.type = 'redeem' THEN ABS(lt.points) ELSE 0 END), 0)`,
        'redeemed',
      )
      .where('lt.tenantId = :tenantId', { tenantId })
      .andWhere('lt.createdAt >= :start AND lt.createdAt <= :end', { start, end })
      .groupBy('month')
      .orderBy('month', 'ASC')
      .getRawMany();

    return {
      totalEarned,
      totalRedeemed,
      redemptionRate: totalEarned > 0 ? Math.round((totalRedeemed / totalEarned) * 1000) / 10 : 0,
      tierDistribution: tierDist.map((r) => ({ tier: r.tier, count: parseInt(r.count) })),
      pointsOverTime: pointsOverTime.map((r) => ({
        month: r.month,
        earned: parseInt(r.earned),
        redeemed: parseInt(r.redeemed),
      })),
    };
  }

  // ── 13. Transaction Log ────────────────────────────────────────────────

  async getTransactionLog(
    tenantId: string,
    page: number = 1,
    limit: number = 20,
    filters?: { status?: string; provider?: string; startDate?: string; endDate?: string },
  ) {
    const qb = this.paymentRepo
      .createQueryBuilder('pt')
      .leftJoin('pt.booking', 'b')
      .leftJoin('b.customer', 'c')
      .leftJoin('c.user', 'u')
      .select('pt.id', 'id')
      .addSelect('pt.bookingId', 'bookingId')
      .addSelect('pt.amount', 'amount')
      .addSelect('pt.currency', 'currency')
      .addSelect('pt.provider', 'provider')
      .addSelect('pt.status', 'status')
      .addSelect('pt.createdAt', 'createdAt')
      .addSelect("CONCAT(u.firstName, ' ', u.lastName)", 'customerName')
      .where('pt.tenantId = :tenantId', { tenantId });

    if (filters?.status) qb.andWhere('pt.status = :status', { status: filters.status });
    if (filters?.provider) qb.andWhere('pt.provider = :provider', { provider: filters.provider });
    if (filters?.startDate) qb.andWhere('pt.createdAt >= :start', { start: new Date(filters.startDate) });
    if (filters?.endDate) qb.andWhere('pt.createdAt <= :end', { end: new Date(filters.endDate) });

    const total = await qb.getCount();

    const data = await qb
      .orderBy('pt.createdAt', 'DESC')
      .offset((page - 1) * limit)
      .limit(limit)
      .getRawMany();

    return {
      data: data.map((r) => ({
        id: r.id,
        bookingId: r.bookingId,
        amount: parseFloat(r.amount),
        currency: r.currency,
        provider: r.provider,
        status: r.status,
        createdAt: r.createdAt,
        customerName: r.customerName,
      })),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  // ── 14. Profit & Loss ──────────────────────────────────────────────────

  async getProfitAndLoss(tenantId: string, startDate: string, endDate: string) {
    const start = new Date(startDate);
    const end = new Date(endDate);

    // Revenue from completed bookings
    const revenueResult = await this.bookingRepo
      .createQueryBuilder('b')
      .select('COALESCE(SUM(b.totalAmount::numeric), 0)', 'revenue')
      .addSelect('COALESCE(SUM(b.tipAmount::numeric), 0)', 'tips')
      .addSelect('COALESCE(SUM(b.discountAmount::numeric), 0)', 'discounts')
      .where('b.tenantId = :tenantId', { tenantId })
      .andWhere('b.status = :status', { status: BookingStatus.COMPLETED })
      .andWhere('b.completedAt >= :start AND b.completedAt <= :end', { start, end })
      .getRawOne();

    // Staff costs (prorate monthly salary to the date range)
    const daysInRange = Math.max(1, Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)));

    const staffResult = await this.staffRepo
      .createQueryBuilder('sp')
      .select('COALESCE(SUM(sp.baseSalary::numeric), 0)', 'totalMonthlySalary')
      .where('sp.tenantId = :tenantId', { tenantId })
      .andWhere('sp.isActive = true')
      .getRawOne();

    const monthlySalary = parseFloat(staffResult.totalMonthlySalary);
    const staffCosts = Math.round((monthlySalary * daysInRange / 30) * 100) / 100;
    const revenue = parseFloat(revenueResult.revenue);
    const tips = parseFloat(revenueResult.tips);
    const discounts = parseFloat(revenueResult.discounts);

    return {
      revenue,
      staffCosts,
      tips,
      discounts,
      netProfit: Math.round((revenue - staffCosts) * 100) / 100,
    };
  }
}
