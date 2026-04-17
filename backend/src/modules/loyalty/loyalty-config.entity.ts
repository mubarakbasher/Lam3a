import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Tenant } from '../tenants/tenant.entity';

export interface TierThresholds {
  silver: number;
  gold: number;
  platinum: number;
}

export interface RedemptionRules {
  pointsPerCurrencyDiscount: number; // e.g., 100 points = 1 EGP off
  maxRedemptionPercentage: number; // e.g., 50 means max 50% of booking total
  minimumPointsToRedeem: number;
}

export interface Campaign {
  id: string;
  name: string;
  multiplier: number; // e.g., 2 for double points
  startDate: string; // ISO8601
  endDate: string;
  washServiceIds: string[] | null; // null means all services
  isActive: boolean;
}

@Entity('loyalty_configs')
export class LoyaltyConfig {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  tenantId: string;

  @ManyToOne(() => Tenant, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'tenantId' })
  tenant: Tenant;

  @Column({ default: true })
  isEnabled: boolean;

  @Column({ type: 'int', default: 1 })
  pointsPerCurrencyUnit: number; // points earned per currency unit spent

  @Column({ type: 'jsonb', nullable: true, default: {} })
  pointsPerWashTypeOverrides: Record<string, number>; // { washServiceId: points }

  @Column({ type: 'jsonb', default: { silver: 500, gold: 1500, platinum: 5000 } })
  tierThresholds: TierThresholds;

  @Column({
    type: 'jsonb',
    default: { pointsPerCurrencyDiscount: 100, maxRedemptionPercentage: 50, minimumPointsToRedeem: 100 },
  })
  redemptionRules: RedemptionRules;

  @Column({ type: 'jsonb', default: [] })
  activeCampaigns: Campaign[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
