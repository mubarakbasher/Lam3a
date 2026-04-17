import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import { Booking, BookingStatus, PaymentStatus } from './booking.entity';
import { WashService } from '../services/wash-service.entity';
import { Location } from '../locations/location.entity';
import { Customer } from '../customers/customer.entity';
import { Vehicle } from '../customers/vehicle.entity';
import { CreateBookingDto } from './dto/create-booking.dto';
import { UpdateBookingDto } from './dto/update-booking.dto';
import { LoyaltyService } from '../loyalty/loyalty.service';

@Injectable()
export class BookingsService {
  constructor(
    @InjectRepository(Booking)
    private readonly bookingRepository: Repository<Booking>,
    @InjectRepository(WashService)
    private readonly washServiceRepo: Repository<WashService>,
    @InjectRepository(Location)
    private readonly locationRepo: Repository<Location>,
    @InjectRepository(Customer)
    private readonly customerRepo: Repository<Customer>,
    @InjectRepository(Vehicle)
    private readonly vehicleRepo: Repository<Vehicle>,
    private readonly loyaltyService: LoyaltyService,
  ) {}

  async create(tenantId: string, customerId: string, dto: CreateBookingDto): Promise<Booking> {
    // Validate related entities belong to tenant
    const washService = await this.washServiceRepo.findOne({ where: { id: dto.washServiceId, tenantId } });
    if (!washService) throw new NotFoundException('Wash service not found');

    const location = await this.locationRepo.findOne({ where: { id: dto.locationId, tenantId, isActive: true } });
    if (!location) throw new NotFoundException('Location not found or inactive');

    const vehicle = await this.vehicleRepo.findOne({ where: { id: dto.vehicleId, tenantId } });
    if (!vehicle) throw new NotFoundException('Vehicle not found');

    // Calculate total
    const addOnsTotal = (dto.selectedAddOns ?? []).reduce((sum, a) => sum + a.price, 0);
    const totalAmount = Number(washService.basePrice) + addOnsTotal;

    const booking = this.bookingRepository.create({
      tenantId,
      customerId,
      vehicleId: dto.vehicleId,
      locationId: dto.locationId,
      washServiceId: dto.washServiceId,
      scheduledAt: new Date(dto.scheduledAt),
      paymentMethod: dto.paymentMethod,
      selectedAddOns: dto.selectedAddOns ?? [],
      notes: dto.notes,
      isWalkIn: dto.isWalkIn ?? false,
      totalAmount,
      discountAmount: 0,
      status: BookingStatus.PENDING,
      paymentStatus: PaymentStatus.UNPAID,
    });

    const savedBooking = await this.bookingRepository.save(booking);

    // Apply loyalty points redemption if requested
    if (dto.loyaltyPointsToRedeem && dto.loyaltyPointsToRedeem > 0) {
      try {
        const { discountAmount } = await this.loyaltyService.redeemPoints(
          tenantId,
          customerId,
          savedBooking.id,
          dto.loyaltyPointsToRedeem,
          totalAmount,
        );
        savedBooking.totalAmount = totalAmount - discountAmount;
        savedBooking.discountAmount = discountAmount;
        await this.bookingRepository.save(savedBooking);
      } catch {
        // If redemption fails, booking still proceeds without discount
      }
    }

    return savedBooking;
  }

  async findByTenant(tenantId: string, filters?: { locationId?: string; status?: BookingStatus; date?: string }): Promise<Booking[]> {
    const query = this.bookingRepository.createQueryBuilder('booking')
      .leftJoinAndSelect('booking.customer', 'customer')
      .leftJoinAndSelect('customer.user', 'user')
      .leftJoinAndSelect('booking.vehicle', 'vehicle')
      .leftJoinAndSelect('booking.location', 'location')
      .leftJoinAndSelect('booking.washService', 'washService')
      .leftJoinAndSelect('booking.assignedStaff', 'staff')
      .where('booking.tenantId = :tenantId', { tenantId });

    if (filters?.locationId) query.andWhere('booking.locationId = :locationId', { locationId: filters.locationId });
    if (filters?.status) query.andWhere('booking.status = :status', { status: filters.status });
    if (filters?.date) {
      const start = new Date(filters.date);
      start.setHours(0, 0, 0, 0);
      const end = new Date(filters.date);
      end.setHours(23, 59, 59, 999);
      query.andWhere('booking.scheduledAt BETWEEN :start AND :end', { start, end });
    }

    return query.orderBy('booking.scheduledAt', 'ASC').getMany();
  }

  async findByCustomer(customerId: string): Promise<Booking[]> {
    return this.bookingRepository.find({
      where: { customerId },
      relations: ['location', 'washService', 'vehicle'],
      order: { scheduledAt: 'DESC' },
    });
  }

  async findById(id: string): Promise<Booking> {
    const booking = await this.bookingRepository.findOne({
      where: { id },
      relations: ['customer', 'customer.user', 'vehicle', 'location', 'washService', 'assignedStaff'],
    });
    if (!booking) throw new NotFoundException('Booking not found');
    return booking;
  }

  async update(id: string, tenantId: string, dto: UpdateBookingDto): Promise<Booking> {
    const booking = await this.findById(id);
    if (booking.tenantId !== tenantId) throw new ForbiddenException();

    if (dto.scheduledAt) booking.scheduledAt = new Date(dto.scheduledAt);
    if (dto.status) {
      booking.status = dto.status;
      if (dto.status === BookingStatus.IN_PROGRESS && !booking.startedAt) booking.startedAt = new Date();
      if (dto.status === BookingStatus.COMPLETED && !booking.completedAt) booking.completedAt = new Date();
    }
    if (dto.assignedStaffId !== undefined) booking.assignedStaffId = dto.assignedStaffId;
    if (dto.notes !== undefined) booking.notes = dto.notes;

    const saved = await this.bookingRepository.save(booking);

    // Award loyalty points on booking completion
    if (dto.status === BookingStatus.COMPLETED && booking.customerId) {
      try {
        await this.loyaltyService.earnPoints(
          tenantId,
          booking.customerId,
          booking.id,
          booking.washServiceId,
          Number(booking.totalAmount),
        );
      } catch {
        // Points earning failure should not break booking update
      }
    }

    return saved;
  }

  async cancel(id: string, tenantId: string, requesterId: string): Promise<Booking> {
    const booking = await this.findById(id);
    if (booking.tenantId !== tenantId) throw new ForbiddenException();
    if ([BookingStatus.COMPLETED, BookingStatus.CANCELLED].includes(booking.status)) {
      throw new BadRequestException('Cannot cancel a completed or already cancelled booking');
    }
    booking.status = BookingStatus.CANCELLED;
    const saved = await this.bookingRepository.save(booking);

    // Refund redeemed loyalty points if any
    if (booking.loyaltyPointsRedeemed > 0 && booking.customerId) {
      try {
        await this.loyaltyService.refundRedeemedPoints(tenantId, booking.customerId, booking.id);
      } catch {
        // Refund failure should not break cancellation
      }
    }

    return saved;
  }

  async getAvailableSlots(tenantId: string, locationId: string, washServiceId: string, date: string): Promise<string[]> {
    const location = await this.locationRepo.findOne({ where: { id: locationId, tenantId } });
    if (!location) throw new NotFoundException('Location not found');

    const washService = await this.washServiceRepo.findOne({ where: { id: washServiceId, tenantId } });
    if (!washService) throw new NotFoundException('Wash service not found');

    const start = new Date(date);
    start.setHours(0, 0, 0, 0);
    const end = new Date(date);
    end.setHours(23, 59, 59, 999);

    const existingBookings = await this.bookingRepository.find({
      where: {
        locationId,
        scheduledAt: Between(start, end),
      },
      select: ['scheduledAt'],
    });

    // Generate hourly slots from 8am to 8pm
    const slots: string[] = [];
    const bookedTimes = new Set(existingBookings.map((b) => b.scheduledAt.toISOString()));
    const capacity = location.dailyCarCapacity;
    const bookedCount = existingBookings.length;

    if (bookedCount >= capacity) return [];

    for (let hour = 8; hour <= 20; hour++) {
      const slotTime = new Date(date);
      slotTime.setHours(hour, 0, 0, 0);
      if (slotTime > new Date()) {
        slots.push(slotTime.toISOString());
      }
    }

    return slots.filter((s) => !bookedTimes.has(s));
  }
}
