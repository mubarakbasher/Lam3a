import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PaymentTransaction, TransactionStatus } from './payment-transaction.entity';
import { Booking, PaymentStatus, PaymentMethod } from '../bookings/booking.entity';
import { InitiatePaymentDto, PaymentProviderEnum } from './dto/initiate-payment.dto';

@Injectable()
export class PaymentsService {
  constructor(
    @InjectRepository(PaymentTransaction)
    private readonly transactionRepo: Repository<PaymentTransaction>,
    @InjectRepository(Booking)
    private readonly bookingRepo: Repository<Booking>,
  ) {}

  async initiatePayment(
    tenantId: string,
    dto: InitiatePaymentDto,
  ): Promise<{ transaction: PaymentTransaction; paymentUrl?: string }> {
    const booking = await this.bookingRepo.findOne({ where: { id: dto.bookingId, tenantId } });
    if (!booking) throw new NotFoundException('Booking not found');

    if (booking.paymentStatus === PaymentStatus.PAID) {
      throw new BadRequestException('Booking is already paid');
    }

    const transaction = this.transactionRepo.create({
      tenantId,
      bookingId: dto.bookingId,
      amount: Number(booking.totalAmount),
      currency: 'EGP',
      provider: dto.provider,
      status: TransactionStatus.PENDING,
    });
    await this.transactionRepo.save(transaction);

    // Cash payment — immediately mark as pending, waiting for staff to collect
    if (dto.provider === PaymentProviderEnum.CASH) {
      return { transaction };
    }

    // Paymob / Fawry — return a placeholder URL (real integration in Phase 2)
    const paymentUrl = `https://payment.placeholder/${dto.provider}/${transaction.id}`;
    return { transaction, paymentUrl };
  }

  async confirmCashPayment(transactionId: string, tenantId: string): Promise<PaymentTransaction> {
    const transaction = await this.transactionRepo.findOne({
      where: { id: transactionId, tenantId },
      relations: ['booking'],
    });
    if (!transaction) throw new NotFoundException('Transaction not found');

    transaction.status = TransactionStatus.SUCCESS;
    await this.transactionRepo.save(transaction);

    // Update booking payment status
    await this.bookingRepo.update(transaction.bookingId, {
      paymentStatus: PaymentStatus.PAID,
      paymentMethod: PaymentMethod.CASH,
      paymentReference: transactionId,
    });

    return transaction;
  }

  async handleWebhook(provider: string, payload: Record<string, unknown>): Promise<void> {
    // Placeholder for Paymob/Fawry webhook handling
    // Will be implemented when integrating real payment gateways
    const providerTransactionId = String(payload['id'] ?? payload['merchantRefNumber'] ?? '');
    const success = payload['success'] === true || payload['statusCode'] === '200';

    if (providerTransactionId) {
      await this.transactionRepo.update(
        { providerTransactionId },
        {
          status: success ? TransactionStatus.SUCCESS : TransactionStatus.FAILED,
          providerResponse: payload as Record<string, any>,
        },
      );
    }
  }

  async getTransactionsByBooking(bookingId: string): Promise<PaymentTransaction[]> {
    return this.transactionRepo.find({ where: { bookingId }, order: { createdAt: 'DESC' } });
  }

  async getTransactionsByTenant(tenantId: string): Promise<PaymentTransaction[]> {
    return this.transactionRepo.find({ where: { tenantId }, order: { createdAt: 'DESC' } });
  }
}
