import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BookingsController } from './bookings.controller';
import { BookingsService } from './bookings.service';
import { AvailabilityService } from './availability.service';
import { Booking } from './booking.entity';
import { WashService } from '../services/wash-service.entity';
import { Location } from '../locations/location.entity';
import { Customer } from '../customers/customer.entity';
import { Vehicle } from '../customers/vehicle.entity';
import { StaffProfile } from '../staff/staff-profile.entity';
import { LoyaltyModule } from '../loyalty/loyalty.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Booking, WashService, Location, Customer, Vehicle, StaffProfile]),
    LoyaltyModule,
  ],
  controllers: [BookingsController],
  providers: [BookingsService, AvailabilityService],
  exports: [BookingsService, AvailabilityService],
})
export class BookingsModule {}
