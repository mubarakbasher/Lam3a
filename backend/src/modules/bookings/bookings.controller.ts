import { Controller, Get, Post, Patch, Param, Body, UseGuards, Query, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { BookingsService } from './bookings.service';
import { CreateBookingDto } from './dto/create-booking.dto';
import { UpdateBookingDto } from './dto/update-booking.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { User, UserRole } from '../users/user.entity';
import { BookingStatus } from './booking.entity';

@ApiTags('Bookings')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('bookings')
export class BookingsController {
  constructor(private readonly bookingsService: BookingsService) {}

  @Post()
  @Roles(UserRole.CUSTOMER, UserRole.OWNER, UserRole.MANAGER, UserRole.STAFF)
  @ApiOperation({ summary: 'Create a new booking' })
  create(@Body() dto: CreateBookingDto, @CurrentUser() user: User) {
    // For now, customerId will be resolved from the customer profile
    // This will be refined when the customers module is fully built
    return this.bookingsService.create(user.tenantId!, user.id, dto);
  }

  @Get()
  @Roles(UserRole.OWNER, UserRole.MANAGER, UserRole.STAFF, UserRole.SAAS_ADMIN)
  @ApiOperation({ summary: 'List all bookings for tenant' })
  @ApiQuery({ name: 'locationId', required: false })
  @ApiQuery({ name: 'status', required: false, enum: BookingStatus })
  @ApiQuery({ name: 'date', required: false, description: 'YYYY-MM-DD' })
  findAll(
    @CurrentUser() user: User,
    @Query('locationId') locationId?: string,
    @Query('status') status?: BookingStatus,
    @Query('date') date?: string,
  ) {
    return this.bookingsService.findByTenant(user.tenantId!, { locationId, status, date });
  }

  @Get('my')
  @Roles(UserRole.CUSTOMER)
  @ApiOperation({ summary: 'Get current customer bookings' })
  getMyBookings(@CurrentUser() user: User) {
    return this.bookingsService.findByCustomer(user.id);
  }

  @Get('availability')
  @ApiOperation({ summary: 'Get available time slots for a location and service on a date' })
  @ApiQuery({ name: 'locationId', required: true })
  @ApiQuery({ name: 'washServiceId', required: true })
  @ApiQuery({ name: 'date', required: true, description: 'YYYY-MM-DD' })
  getAvailability(
    @CurrentUser() user: User,
    @Query('locationId') locationId: string,
    @Query('washServiceId') washServiceId: string,
    @Query('date') date: string,
  ) {
    return this.bookingsService.getAvailableSlots(user.tenantId!, locationId, washServiceId, date);
  }

  @Get(':id')
  @Roles(UserRole.OWNER, UserRole.MANAGER, UserRole.STAFF, UserRole.CUSTOMER, UserRole.SAAS_ADMIN)
  @ApiOperation({ summary: 'Get booking by ID' })
  findOne(@Param('id') id: string) {
    return this.bookingsService.findById(id);
  }

  @Patch(':id')
  @Roles(UserRole.OWNER, UserRole.MANAGER, UserRole.STAFF, UserRole.SAAS_ADMIN)
  @ApiOperation({ summary: 'Update booking (status, reschedule, assign staff)' })
  update(@Param('id') id: string, @Body() dto: UpdateBookingDto, @CurrentUser() user: User) {
    return this.bookingsService.update(id, user.tenantId!, dto);
  }

  @Patch(':id/cancel')
  @HttpCode(HttpStatus.OK)
  @Roles(UserRole.OWNER, UserRole.MANAGER, UserRole.CUSTOMER, UserRole.SAAS_ADMIN)
  @ApiOperation({ summary: 'Cancel a booking' })
  cancel(@Param('id') id: string, @CurrentUser() user: User) {
    return this.bookingsService.cancel(id, user.tenantId!, user.id);
  }
}
