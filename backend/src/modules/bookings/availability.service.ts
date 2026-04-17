import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import { Booking, BookingStatus } from './booking.entity';
import { Location } from '../locations/location.entity';
import { WashService } from '../services/wash-service.entity';
import { StaffProfile } from '../staff/staff-profile.entity';

export interface TimeSlot {
  time: string; // ISO string
  available: boolean;
  bookedCount: number;
  capacity: number;
}

@Injectable()
export class AvailabilityService {
  constructor(
    @InjectRepository(Booking)
    private readonly bookingRepo: Repository<Booking>,
    @InjectRepository(Location)
    private readonly locationRepo: Repository<Location>,
    @InjectRepository(WashService)
    private readonly washServiceRepo: Repository<WashService>,
    @InjectRepository(StaffProfile)
    private readonly staffProfileRepo: Repository<StaffProfile>,
  ) {}

  async getAvailableSlots(
    tenantId: string,
    locationId: string,
    washServiceId: string,
    date: string,
  ): Promise<TimeSlot[]> {
    const location = await this.locationRepo.findOne({ where: { id: locationId, tenantId, isActive: true } });
    if (!location) return [];

    const washService = await this.washServiceRepo.findOne({ where: { id: washServiceId, tenantId, isActive: true } });
    if (!washService) return [];

    const dayStart = new Date(date);
    dayStart.setHours(0, 0, 0, 0);
    const dayEnd = new Date(date);
    dayEnd.setHours(23, 59, 59, 999);

    // Get existing active bookings for this day at this location
    const existingBookings = await this.bookingRepo.find({
      where: {
        locationId,
        scheduledAt: Between(dayStart, dayEnd),
      },
      select: ['scheduledAt', 'status'],
    });

    const activeBookings = existingBookings.filter(
      (b) => ![BookingStatus.CANCELLED].includes(b.status),
    );

    // Get operating hours for the day
    const dayOfWeek = new Date(date).toLocaleDateString('en-US', { weekday: 'short' }).toLowerCase();
    const hours = location.operatingHours?.[dayOfWeek];
    const openHour = hours && !hours.isClosed ? parseInt(hours.open.split(':')[0], 10) : 8;
    const closeHour = hours && !hours.isClosed ? parseInt(hours.close.split(':')[0], 10) : 20;

    if (hours?.isClosed) return [];

    // Build slot map: count bookings per hour
    const slotBookingCount = new Map<number, number>();
    for (const booking of activeBookings) {
      const hour = new Date(booking.scheduledAt).getHours();
      slotBookingCount.set(hour, (slotBookingCount.get(hour) ?? 0) + 1);
    }

    // Calculate concurrent capacity per slot
    // Assume each wash takes durationMinutes; capacity = floor(60 / durationMinutes) * dailyCarCapacity / hoursOpen
    const hoursOpen = closeHour - openHour;
    const capacityPerHour = Math.max(1, Math.floor(location.dailyCarCapacity / hoursOpen));

    const slots: TimeSlot[] = [];
    const now = new Date();

    for (let hour = openHour; hour < closeHour; hour++) {
      const slotDate = new Date(date);
      slotDate.setHours(hour, 0, 0, 0);

      // Skip past slots
      if (slotDate <= now) continue;

      const booked = slotBookingCount.get(hour) ?? 0;
      slots.push({
        time: slotDate.toISOString(),
        available: booked < capacityPerHour,
        bookedCount: booked,
        capacity: capacityPerHour,
      });
    }

    return slots;
  }

  async isSlotAvailable(
    tenantId: string,
    locationId: string,
    scheduledAt: Date,
  ): Promise<boolean> {
    const location = await this.locationRepo.findOne({ where: { id: locationId, tenantId, isActive: true } });
    if (!location) return false;

    const dayStart = new Date(scheduledAt);
    dayStart.setHours(0, 0, 0, 0);
    const dayEnd = new Date(scheduledAt);
    dayEnd.setHours(23, 59, 59, 999);

    const dayBookings = await this.bookingRepo.count({
      where: { locationId, scheduledAt: Between(dayStart, dayEnd) },
    });

    return dayBookings < location.dailyCarCapacity;
  }
}
