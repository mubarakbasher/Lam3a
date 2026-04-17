import { Controller, Post, Get, Param, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { PaymentsService } from './payments.service';
import { InitiatePaymentDto } from './dto/initiate-payment.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { User, UserRole } from '../users/user.entity';

@ApiTags('Payments')
@Controller('payments')
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Post('initiate')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.CUSTOMER, UserRole.OWNER, UserRole.MANAGER, UserRole.STAFF)
  @ApiOperation({ summary: 'Initiate a payment for a booking' })
  initiatePayment(@Body() dto: InitiatePaymentDto, @CurrentUser() user: User) {
    return this.paymentsService.initiatePayment(user.tenantId!, dto);
  }

  @Post('cash/:transactionId/confirm')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.STAFF, UserRole.MANAGER, UserRole.OWNER)
  @ApiOperation({ summary: 'Confirm cash payment received by staff' })
  confirmCash(@Param('transactionId') transactionId: string, @CurrentUser() user: User) {
    return this.paymentsService.confirmCashPayment(transactionId, user.tenantId!);
  }

  @Post('webhook/:provider')
  @ApiOperation({ summary: 'Payment gateway webhook endpoint' })
  handleWebhook(@Param('provider') provider: string, @Body() payload: Record<string, unknown>) {
    return this.paymentsService.handleWebhook(provider, payload);
  }

  @Get('booking/:bookingId')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Get payment transactions for a booking' })
  getByBooking(@Param('bookingId') bookingId: string) {
    return this.paymentsService.getTransactionsByBooking(bookingId);
  }

  @Get()
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.OWNER, UserRole.MANAGER, UserRole.SAAS_ADMIN)
  @ApiOperation({ summary: 'Get all transactions for tenant' })
  getAll(@CurrentUser() user: User) {
    return this.paymentsService.getTransactionsByTenant(user.tenantId!);
  }
}
