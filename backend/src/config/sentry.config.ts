import * as Sentry from '@sentry/node';
import { ConfigService } from '@nestjs/config';

export function initSentry(configService: ConfigService): void {
  const dsn = configService.get<string>('SENTRY_DSN');
  if (!dsn) return;

  Sentry.init({
    dsn,
    environment: process.env.NODE_ENV ?? 'development',
    tracesSampleRate: process.env.NODE_ENV === 'production' ? 0.1 : 1.0,
  });
}
