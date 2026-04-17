import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AnalyticsController } from './analytics.controller';
import { AnalyticsService } from './analytics.service';
import { Booking } from '../bookings/booking.entity';
import { PaymentTransaction } from '../payments/payment-transaction.entity';
import { Customer } from '../customers/customer.entity';
import { LoyaltyTransaction } from '../customers/loyalty-transaction.entity';
import { StaffProfile } from '../staff/staff-profile.entity';
import { Review } from '../bookings/review.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Booking, PaymentTransaction, Customer, LoyaltyTransaction, StaffProfile, Review])],
  controllers: [AnalyticsController],
  providers: [AnalyticsService],
})
export class AnalyticsModule {}
