import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LoyaltyController } from './loyalty.controller';
import { LoyaltyService } from './loyalty.service';
import { LoyaltyConfig } from './loyalty-config.entity';
import { LoyaltyTransaction } from '../customers/loyalty-transaction.entity';
import { Customer } from '../customers/customer.entity';
import { Booking } from '../bookings/booking.entity';

@Module({
  imports: [TypeOrmModule.forFeature([LoyaltyConfig, LoyaltyTransaction, Customer, Booking])],
  controllers: [LoyaltyController],
  providers: [LoyaltyService],
  exports: [LoyaltyService],
})
export class LoyaltyModule {}
