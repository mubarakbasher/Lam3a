import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { LoyaltyConfig, Campaign } from './loyalty-config.entity';
import { LoyaltyTransaction, LoyaltyTransactionType } from '../customers/loyalty-transaction.entity';
import { Customer, LoyaltyTier } from '../customers/customer.entity';
import { Booking } from '../bookings/booking.entity';
import { UpdateLoyaltyConfigDto } from './dto/update-loyalty-config.dto';
import { AdjustPointsDto } from './dto/adjust-points.dto';
import { CreateCampaignDto, UpdateCampaignDto } from './dto/create-campaign.dto';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class LoyaltyService {
  constructor(
    @InjectRepository(LoyaltyConfig)
    private readonly configRepo: Repository<LoyaltyConfig>,
    @InjectRepository(LoyaltyTransaction)
    private readonly transactionRepo: Repository<LoyaltyTransaction>,
    @InjectRepository(Customer)
    private readonly customerRepo: Repository<Customer>,
    @InjectRepository(Booking)
    private readonly bookingRepo: Repository<Booking>,
    private readonly dataSource: DataSource,
  ) {}

  async getOrCreateConfig(tenantId: string): Promise<LoyaltyConfig> {
    let config = await this.configRepo.findOne({ where: { tenantId } });
    if (!config) {
      config = this.configRepo.create({ tenantId });
      config = await this.configRepo.save(config);
    }
    return config;
  }

  async updateConfig(tenantId: string, dto: UpdateLoyaltyConfigDto): Promise<LoyaltyConfig> {
    const config = await this.getOrCreateConfig(tenantId);
    Object.assign(config, dto);
    return this.configRepo.save(config);
  }

  async earnPoints(
    tenantId: string,
    customerId: string,
    bookingId: string,
    washServiceId: string,
    amountPaid: number,
  ): Promise<LoyaltyTransaction | null> {
    const config = await this.getOrCreateConfig(tenantId);
    if (!config.isEnabled) return null;

    return this.dataSource.transaction(async (manager) => {
      const customer = await manager.findOne(Customer, { where: { id: customerId, tenantId } });
      if (!customer) throw new NotFoundException('Customer not found');

      // Calculate base points
      let points: number;
      const override = config.pointsPerWashTypeOverrides?.[washServiceId];
      if (override !== undefined && override !== null) {
        points = override;
      } else {
        points = Math.floor(amountPaid * config.pointsPerCurrencyUnit);
      }

      // Apply campaign multiplier if any active campaign matches
      const now = new Date();
      const activeCampaign = (config.activeCampaigns || []).find((c) => {
        if (!c.isActive) return false;
        const start = new Date(c.startDate);
        const end = new Date(c.endDate);
        if (now < start || now > end) return false;
        if (c.washServiceIds && c.washServiceIds.length > 0) {
          return c.washServiceIds.includes(washServiceId);
        }
        return true;
      });

      if (activeCampaign) {
        points = Math.floor(points * activeCampaign.multiplier);
      }

      if (points <= 0) return null;

      // Update customer
      customer.loyaltyPoints += points;
      customer.totalWashes += 1;
      customer.totalSpent = Number(customer.totalSpent) + amountPaid;

      // Recalculate tier based on lifetime earned (totalSpent-based)
      customer.loyaltyTier = this.calculateTier(customer.totalSpent, config);

      await manager.save(Customer, customer);

      // Update booking
      await manager.update(Booking, bookingId, { loyaltyPointsEarned: points });

      // Create transaction record
      const transaction = manager.create(LoyaltyTransaction, {
        tenantId,
        customerId,
        bookingId,
        type: LoyaltyTransactionType.EARN,
        points,
        balanceAfter: customer.loyaltyPoints,
        description: `Earned ${points} points for wash`,
      });

      return manager.save(LoyaltyTransaction, transaction);
    });
  }

  async redeemPoints(
    tenantId: string,
    customerId: string,
    bookingId: string,
    pointsToRedeem: number,
    bookingTotal: number,
  ): Promise<{ discountAmount: number; transaction: LoyaltyTransaction }> {
    const config = await this.getOrCreateConfig(tenantId);
    if (!config.isEnabled) {
      throw new BadRequestException('Loyalty program is not enabled');
    }

    const rules = config.redemptionRules;

    if (pointsToRedeem < rules.minimumPointsToRedeem) {
      throw new BadRequestException(`Minimum ${rules.minimumPointsToRedeem} points required to redeem`);
    }

    return this.dataSource.transaction(async (manager) => {
      const customer = await manager.findOne(Customer, { where: { id: customerId, tenantId } });
      if (!customer) throw new NotFoundException('Customer not found');

      if (customer.loyaltyPoints < pointsToRedeem) {
        throw new BadRequestException('Insufficient loyalty points');
      }

      // Calculate discount
      let discountAmount = pointsToRedeem / rules.pointsPerCurrencyDiscount;

      // Cap at max redemption percentage
      const maxDiscount = (bookingTotal * rules.maxRedemptionPercentage) / 100;
      if (discountAmount > maxDiscount) {
        discountAmount = maxDiscount;
      }

      discountAmount = Math.round(discountAmount * 100) / 100;

      // Update customer
      customer.loyaltyPoints -= pointsToRedeem;
      await manager.save(Customer, customer);

      // Update booking
      await manager.update(Booking, bookingId, {
        loyaltyPointsRedeemed: pointsToRedeem,
        discountAmount,
      });

      // Create transaction
      const transaction = manager.create(LoyaltyTransaction, {
        tenantId,
        customerId,
        bookingId,
        type: LoyaltyTransactionType.REDEEM,
        points: -pointsToRedeem,
        balanceAfter: customer.loyaltyPoints,
        description: `Redeemed ${pointsToRedeem} points for ${discountAmount} EGP discount`,
      });

      const saved = await manager.save(LoyaltyTransaction, transaction);
      return { discountAmount, transaction: saved };
    });
  }

  async refundRedeemedPoints(tenantId: string, customerId: string, bookingId: string): Promise<void> {
    const booking = await this.bookingRepo.findOne({ where: { id: bookingId } });
    if (!booking || booking.loyaltyPointsRedeemed <= 0) return;

    await this.dataSource.transaction(async (manager) => {
      const customer = await manager.findOne(Customer, { where: { id: customerId, tenantId } });
      if (!customer) return;

      customer.loyaltyPoints += booking.loyaltyPointsRedeemed;
      await manager.save(Customer, customer);

      const transaction = manager.create(LoyaltyTransaction, {
        tenantId,
        customerId,
        bookingId,
        type: LoyaltyTransactionType.ADJUST,
        points: booking.loyaltyPointsRedeemed,
        balanceAfter: customer.loyaltyPoints,
        description: `Refund of ${booking.loyaltyPointsRedeemed} points due to booking cancellation`,
      });
      await manager.save(LoyaltyTransaction, transaction);
    });
  }

  async adjustPoints(tenantId: string, dto: AdjustPointsDto): Promise<LoyaltyTransaction> {
    return this.dataSource.transaction(async (manager) => {
      const customer = await manager.findOne(Customer, { where: { id: dto.customerId, tenantId } });
      if (!customer) throw new NotFoundException('Customer not found');

      customer.loyaltyPoints += dto.points;
      if (customer.loyaltyPoints < 0) customer.loyaltyPoints = 0;

      const config = await this.getOrCreateConfig(tenantId);
      customer.loyaltyTier = this.calculateTier(customer.totalSpent, config);

      await manager.save(Customer, customer);

      const transaction = manager.create(LoyaltyTransaction, {
        tenantId,
        customerId: dto.customerId,
        type: LoyaltyTransactionType.ADJUST,
        points: dto.points,
        balanceAfter: customer.loyaltyPoints,
        description: dto.description,
      });

      return manager.save(LoyaltyTransaction, transaction);
    });
  }

  async getCustomerLoyalty(tenantId: string, customerId: string) {
    const customer = await this.customerRepo.findOne({ where: { id: customerId, tenantId } });
    if (!customer) throw new NotFoundException('Customer not found');

    const config = await this.getOrCreateConfig(tenantId);
    const tierProgress = this.calculateTierProgress(customer.totalSpent, config);

    return {
      points: customer.loyaltyPoints,
      tier: customer.loyaltyTier,
      tierProgress,
      totalWashes: customer.totalWashes,
      totalSpent: Number(customer.totalSpent),
      isEnabled: config.isEnabled,
      redemptionRules: config.redemptionRules,
    };
  }

  async getTransactionHistory(
    customerId: string,
    page: number = 1,
    limit: number = 20,
  ) {
    const [transactions, total] = await this.transactionRepo.findAndCount({
      where: { customerId },
      order: { createdAt: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });

    return {
      data: transactions,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async getAvailableRewards(tenantId: string, customerId: string) {
    const customer = await this.customerRepo.findOne({ where: { id: customerId, tenantId } });
    if (!customer) throw new NotFoundException('Customer not found');

    const config = await this.getOrCreateConfig(tenantId);
    if (!config.isEnabled) return [];

    const rules = config.redemptionRules;
    if (customer.loyaltyPoints < rules.minimumPointsToRedeem) return [];

    // Generate reward tiers based on current balance
    const rewards: Array<{ pointsCost: number; discountAmount: number; description: string }> = [];
    const steps = [rules.minimumPointsToRedeem, 250, 500, 1000, 2000];

    for (const step of steps) {
      if (customer.loyaltyPoints >= step) {
        const discount = step / rules.pointsPerCurrencyDiscount;
        rewards.push({
          pointsCost: step,
          discountAmount: Math.round(discount * 100) / 100,
          description: `Redeem ${step} points for ${discount} EGP off`,
        });
      }
    }

    return rewards;
  }

  // Campaign CRUD
  async addCampaign(tenantId: string, dto: CreateCampaignDto): Promise<LoyaltyConfig> {
    const config = await this.getOrCreateConfig(tenantId);
    const campaign: Campaign = {
      id: uuidv4(),
      name: dto.name,
      multiplier: dto.multiplier,
      startDate: dto.startDate,
      endDate: dto.endDate,
      washServiceIds: dto.washServiceIds || null,
      isActive: dto.isActive ?? true,
    };
    config.activeCampaigns = [...(config.activeCampaigns || []), campaign];
    return this.configRepo.save(config);
  }

  async updateCampaign(tenantId: string, campaignId: string, dto: UpdateCampaignDto): Promise<LoyaltyConfig> {
    const config = await this.getOrCreateConfig(tenantId);
    const idx = (config.activeCampaigns || []).findIndex((c) => c.id === campaignId);
    if (idx === -1) throw new NotFoundException('Campaign not found');

    config.activeCampaigns[idx] = { ...config.activeCampaigns[idx], ...dto };
    return this.configRepo.save(config);
  }

  async deleteCampaign(tenantId: string, campaignId: string): Promise<LoyaltyConfig> {
    const config = await this.getOrCreateConfig(tenantId);
    config.activeCampaigns = (config.activeCampaigns || []).filter((c) => c.id !== campaignId);
    return this.configRepo.save(config);
  }

  async getCustomersWithLoyalty(tenantId: string) {
    return this.customerRepo.find({
      where: { tenantId },
      relations: ['user'],
      order: { loyaltyPoints: 'DESC' },
    });
  }

  // Private helpers
  private calculateTier(totalSpent: number, config: LoyaltyConfig): LoyaltyTier {
    const spent = Number(totalSpent);
    const thresholds = config.tierThresholds;
    // Tier based on lifetime spend * pointsPerCurrencyUnit
    const lifetimePoints = Math.floor(spent * config.pointsPerCurrencyUnit);

    if (lifetimePoints >= thresholds.platinum) return LoyaltyTier.PLATINUM;
    if (lifetimePoints >= thresholds.gold) return LoyaltyTier.GOLD;
    if (lifetimePoints >= thresholds.silver) return LoyaltyTier.SILVER;
    return LoyaltyTier.BRONZE;
  }

  private calculateTierProgress(totalSpent: number, config: LoyaltyConfig) {
    const lifetimePoints = Math.floor(Number(totalSpent) * config.pointsPerCurrencyUnit);
    const thresholds = config.tierThresholds;

    let currentTier: string;
    let nextTier: string | null;
    let pointsNeeded: number;
    let currentThreshold: number;
    let nextThreshold: number;

    if (lifetimePoints >= thresholds.platinum) {
      currentTier = 'platinum';
      nextTier = null;
      pointsNeeded = 0;
      currentThreshold = thresholds.platinum;
      nextThreshold = thresholds.platinum;
    } else if (lifetimePoints >= thresholds.gold) {
      currentTier = 'gold';
      nextTier = 'platinum';
      pointsNeeded = thresholds.platinum - lifetimePoints;
      currentThreshold = thresholds.gold;
      nextThreshold = thresholds.platinum;
    } else if (lifetimePoints >= thresholds.silver) {
      currentTier = 'silver';
      nextTier = 'gold';
      pointsNeeded = thresholds.gold - lifetimePoints;
      currentThreshold = thresholds.silver;
      nextThreshold = thresholds.gold;
    } else {
      currentTier = 'bronze';
      nextTier = 'silver';
      pointsNeeded = thresholds.silver - lifetimePoints;
      currentThreshold = 0;
      nextThreshold = thresholds.silver;
    }

    const range = nextThreshold - currentThreshold;
    const progress = range > 0 ? ((lifetimePoints - currentThreshold) / range) * 100 : 100;

    return {
      currentTier,
      nextTier,
      pointsNeeded,
      lifetimePoints,
      percentage: Math.min(Math.round(progress), 100),
    };
  }
}
