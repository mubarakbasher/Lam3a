import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';
import { Notification, NotificationType } from './notification.entity';
import { User } from '../users/user.entity';

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);
  private transporter: nodemailer.Transporter;

  constructor(
    @InjectRepository(Notification)
    private readonly notificationRepo: Repository<Notification>,
    private readonly configService: ConfigService,
  ) {
    this.transporter = nodemailer.createTransport({
      host: configService.get<string>('SMTP_HOST') ?? 'smtp.gmail.com',
      port: parseInt(configService.get<string>('SMTP_PORT') ?? '587', 10),
      secure: false,
      auth: {
        user: configService.get<string>('SMTP_USER'),
        pass: configService.get<string>('SMTP_PASS'),
      },
    });
  }

  async createInApp(params: {
    tenantId?: string;
    userId: string;
    type: NotificationType;
    title: string;
    body: string;
    data?: Record<string, unknown>;
  }): Promise<Notification> {
    const notification = this.notificationRepo.create({
      tenantId: params.tenantId,
      userId: params.userId,
      type: params.type,
      title: params.title,
      body: params.body,
      data: params.data,
    });
    return this.notificationRepo.save(notification);
  }

  async sendEmail(to: string, subject: string, html: string): Promise<void> {
    try {
      await this.transporter.sendMail({
        from: `"Lam3a" <${this.configService.get<string>('SMTP_USER')}>`,
        to,
        subject,
        html,
      });
    } catch (err) {
      this.logger.error(`Failed to send email to ${to}: ${String(err)}`);
    }
  }

  async sendBookingConfirmation(
    user: User,
    bookingDetails: {
      bookingId: string;
      locationName: string;
      serviceName: string;
      scheduledAt: Date;
      totalAmount: number;
    },
  ): Promise<void> {
    const html = `
      <h2>Booking Confirmed!</h2>
      <p>Hi ${user.firstName},</p>
      <p>Your car wash booking has been confirmed.</p>
      <ul>
        <li><strong>Location:</strong> ${bookingDetails.locationName}</li>
        <li><strong>Service:</strong> ${bookingDetails.serviceName}</li>
        <li><strong>Date &amp; Time:</strong> ${bookingDetails.scheduledAt.toLocaleString()}</li>
        <li><strong>Total:</strong> EGP ${bookingDetails.totalAmount}</li>
      </ul>
      <p>Booking Reference: <strong>${bookingDetails.bookingId}</strong></p>
      <p>Thank you for choosing us!</p>
    `;

    await this.sendEmail(user.email, 'Booking Confirmed — Lam3a', html);
    await this.createInApp({
      tenantId: user.tenantId ?? undefined,
      userId: user.id,
      type: NotificationType.BOOKING_CONFIRMED,
      title: 'Booking Confirmed',
      body: `Your ${bookingDetails.serviceName} at ${bookingDetails.locationName} on ${bookingDetails.scheduledAt.toLocaleDateString()} is confirmed.`,
      data: { bookingId: bookingDetails.bookingId },
    });
  }

  async getUserNotifications(userId: string): Promise<Notification[]> {
    return this.notificationRepo.find({
      where: { userId },
      order: { createdAt: 'DESC' },
      take: 50,
    });
  }

  async markAsRead(id: string, userId: string): Promise<void> {
    await this.notificationRepo.update({ id, userId }, { isRead: true, readAt: new Date() });
  }

  async markAllAsRead(userId: string): Promise<void> {
    await this.notificationRepo.update({ userId, isRead: false }, { isRead: true, readAt: new Date() });
  }
}
