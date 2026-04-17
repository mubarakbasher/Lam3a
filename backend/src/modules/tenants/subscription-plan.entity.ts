import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('subscription_plans')
export class SubscriptionPlanConfig {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  name: string; // free, starter, professional, enterprise

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  monthlyPrice: number;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  yearlyPrice: number;

  @Column({ type: 'int', default: 1 })
  maxLocations: number; // -1 = unlimited

  @Column({ type: 'int', default: 3 })
  maxStaff: number; // -1 = unlimited

  @Column({ type: 'int', default: 100 })
  maxBookingsPerMonth: number; // -1 = unlimited

  @Column({ type: 'jsonb' })
  features: {
    loyaltyProgram: boolean;
    analytics: 'basic' | 'standard' | 'advanced';
    payrollManagement: boolean;
    prioritySupport: boolean;
    customBranding: boolean;
    apiAccess: boolean;
  };

  @Column({ default: true })
  isActive: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
