import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { AnalyticsService } from './analytics.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { User, UserRole } from '../users/user.entity';
import { GroupBy } from './dto/analytics-query.dto';

@ApiTags('Analytics')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.OWNER, UserRole.MANAGER, UserRole.SAAS_ADMIN)
@Controller('analytics')
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  // ── Revenue ────────────────────────────────────────────────────────────

  @Get('revenue/overview')
  @ApiOperation({ summary: 'Get revenue overview with period comparison' })
  @ApiQuery({ name: 'startDate', required: true })
  @ApiQuery({ name: 'endDate', required: true })
  getRevenueOverview(
    @CurrentUser() user: User,
    @Query('startDate') startDate: string,
    @Query('endDate') endDate: string,
  ) {
    return this.analyticsService.getRevenueOverview(user.tenantId!, startDate, endDate);
  }

  @Get('revenue/by-period')
  @ApiOperation({ summary: 'Get revenue grouped by time period' })
  @ApiQuery({ name: 'startDate', required: true })
  @ApiQuery({ name: 'endDate', required: true })
  @ApiQuery({ name: 'groupBy', required: false, enum: GroupBy })
  getRevenueByPeriod(
    @CurrentUser() user: User,
    @Query('startDate') startDate: string,
    @Query('endDate') endDate: string,
    @Query('groupBy') groupBy?: GroupBy,
  ) {
    return this.analyticsService.getRevenueByPeriod(user.tenantId!, startDate, endDate, groupBy);
  }

  @Get('revenue/by-location')
  @ApiOperation({ summary: 'Get revenue breakdown by location' })
  @ApiQuery({ name: 'startDate', required: true })
  @ApiQuery({ name: 'endDate', required: true })
  getRevenueByLocation(
    @CurrentUser() user: User,
    @Query('startDate') startDate: string,
    @Query('endDate') endDate: string,
  ) {
    return this.analyticsService.getRevenueByLocation(user.tenantId!, startDate, endDate);
  }

  @Get('revenue/by-service')
  @ApiOperation({ summary: 'Get revenue breakdown by wash service' })
  @ApiQuery({ name: 'startDate', required: true })
  @ApiQuery({ name: 'endDate', required: true })
  getRevenueByService(
    @CurrentUser() user: User,
    @Query('startDate') startDate: string,
    @Query('endDate') endDate: string,
  ) {
    return this.analyticsService.getRevenueByService(user.tenantId!, startDate, endDate);
  }

  @Get('revenue/by-staff')
  @ApiOperation({ summary: 'Get revenue breakdown by staff member' })
  @ApiQuery({ name: 'startDate', required: true })
  @ApiQuery({ name: 'endDate', required: true })
  getRevenueByStaff(
    @CurrentUser() user: User,
    @Query('startDate') startDate: string,
    @Query('endDate') endDate: string,
  ) {
    return this.analyticsService.getRevenueByStaff(user.tenantId!, startDate, endDate);
  }

  @Get('revenue/by-payment-method')
  @ApiOperation({ summary: 'Get payment method breakdown' })
  @ApiQuery({ name: 'startDate', required: true })
  @ApiQuery({ name: 'endDate', required: true })
  getPaymentMethodBreakdown(
    @CurrentUser() user: User,
    @Query('startDate') startDate: string,
    @Query('endDate') endDate: string,
  ) {
    return this.analyticsService.getPaymentMethodBreakdown(user.tenantId!, startDate, endDate);
  }

  // ── Bookings / Operations ──────────────────────────────────────────────

  @Get('bookings/stats')
  @ApiOperation({ summary: 'Get booking status distribution and completion rate' })
  @ApiQuery({ name: 'startDate', required: true })
  @ApiQuery({ name: 'endDate', required: true })
  getBookingStats(
    @CurrentUser() user: User,
    @Query('startDate') startDate: string,
    @Query('endDate') endDate: string,
  ) {
    return this.analyticsService.getBookingStats(user.tenantId!, startDate, endDate);
  }

  @Get('bookings/cars-washed')
  @ApiOperation({ summary: 'Get cars washed count per period' })
  @ApiQuery({ name: 'startDate', required: true })
  @ApiQuery({ name: 'endDate', required: true })
  @ApiQuery({ name: 'groupBy', required: false, enum: GroupBy })
  @ApiQuery({ name: 'locationId', required: false })
  getCarsWashed(
    @CurrentUser() user: User,
    @Query('startDate') startDate: string,
    @Query('endDate') endDate: string,
    @Query('groupBy') groupBy?: GroupBy,
    @Query('locationId') locationId?: string,
  ) {
    return this.analyticsService.getCarsWashedByPeriod(user.tenantId!, startDate, endDate, groupBy, locationId);
  }

  @Get('bookings/peak-hours')
  @ApiOperation({ summary: 'Get peak hours analysis' })
  @ApiQuery({ name: 'startDate', required: true })
  @ApiQuery({ name: 'endDate', required: true })
  getPeakHours(
    @CurrentUser() user: User,
    @Query('startDate') startDate: string,
    @Query('endDate') endDate: string,
  ) {
    return this.analyticsService.getPeakHoursAnalysis(user.tenantId!, startDate, endDate);
  }

  // ── Staff ──────────────────────────────────────────────────────────────

  @Get('staff/performance')
  @ApiOperation({ summary: 'Get staff performance metrics' })
  @ApiQuery({ name: 'startDate', required: true })
  @ApiQuery({ name: 'endDate', required: true })
  getStaffPerformance(
    @CurrentUser() user: User,
    @Query('startDate') startDate: string,
    @Query('endDate') endDate: string,
  ) {
    return this.analyticsService.getStaffPerformance(user.tenantId!, startDate, endDate);
  }

  // ── Customers ──────────────────────────────────────────────────────────

  @Get('customers/retention')
  @ApiOperation({ summary: 'Get customer retention metrics (new vs returning)' })
  @ApiQuery({ name: 'startDate', required: true })
  @ApiQuery({ name: 'endDate', required: true })
  getCustomerRetention(
    @CurrentUser() user: User,
    @Query('startDate') startDate: string,
    @Query('endDate') endDate: string,
  ) {
    return this.analyticsService.getCustomerRetention(user.tenantId!, startDate, endDate);
  }

  // ── Loyalty ────────────────────────────────────────────────────────────

  @Get('loyalty/effectiveness')
  @ApiOperation({ summary: 'Get loyalty program effectiveness report' })
  @ApiQuery({ name: 'startDate', required: true })
  @ApiQuery({ name: 'endDate', required: true })
  getLoyaltyEffectiveness(
    @CurrentUser() user: User,
    @Query('startDate') startDate: string,
    @Query('endDate') endDate: string,
  ) {
    return this.analyticsService.getLoyaltyEffectiveness(user.tenantId!, startDate, endDate);
  }

  // ── Transactions ───────────────────────────────────────────────────────

  @Get('transactions')
  @ApiOperation({ summary: 'Get paginated payment transaction log' })
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'limit', required: false })
  @ApiQuery({ name: 'status', required: false })
  @ApiQuery({ name: 'provider', required: false })
  @ApiQuery({ name: 'startDate', required: false })
  @ApiQuery({ name: 'endDate', required: false })
  getTransactions(
    @CurrentUser() user: User,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('status') status?: string,
    @Query('provider') provider?: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    return this.analyticsService.getTransactionLog(
      user.tenantId!,
      page ? parseInt(page, 10) : 1,
      limit ? parseInt(limit, 10) : 20,
      { status, provider, startDate, endDate },
    );
  }

  // ── Profit & Loss ──────────────────────────────────────────────────────

  @Get('profit-loss')
  @ApiOperation({ summary: 'Get profit and loss summary' })
  @ApiQuery({ name: 'startDate', required: true })
  @ApiQuery({ name: 'endDate', required: true })
  getProfitLoss(
    @CurrentUser() user: User,
    @Query('startDate') startDate: string,
    @Query('endDate') endDate: string,
  ) {
    return this.analyticsService.getProfitAndLoss(user.tenantId!, startDate, endDate);
  }
}
