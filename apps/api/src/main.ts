import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import cookieParser from 'cookie-parser';
import { RequestMethod, ValidationPipe } from '@nestjs/common';
import { WinstonModule } from 'nest-winston';
import { ResponseInterceptor } from './common/interceptors/response.interceptor';
import { setupSwagger } from './utils/swagger.util';
import { logger } from './common/logger/logger';
import { httpLogger } from './common/middlewares/logger.middleware';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter';
import helmet from 'helmet';
import ratelimit from 'express-rate-limit';
import { NestExpressApplication } from '@nestjs/platform-express';
import * as express from 'express';
import { correlationIdMiddleware } from './common/middlewares/correlationId.middleware';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    bufferLogs: true,
  });
  app.useLogger(WinstonModule.createLogger({ instance: logger }));
  app.set('trust proxy', 1);

  app.use(correlationIdMiddleware);
  app.use(httpLogger);

  app.use(cookieParser());

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    }),
  );

  app.enableCors({
    origin: process.env.CORS_ORIGIN
      ? process.env.CORS_ORIGIN.split(',')
      : false,
    credentials: true,
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  app.setGlobalPrefix('api', {
    exclude: [
      'health',
      'ready',
      'metrics',
      { path: '', method: RequestMethod.GET },
    ],
  });

  app.useGlobalInterceptors(new ResponseInterceptor());

  app.useGlobalFilters(new AllExceptionsFilter());

  setupSwagger(app);
  const authLimiter = ratelimit({
    windowMs: 15 * 60 * 1000,
    max: 5,
  });

  app.use('/api/auth/login', authLimiter);
  app.use('/api/auth/register', authLimiter);

  // Anti-spam: limit public lead submissions (POST only) per IP.
  app.use(
    '/api/leads',
    ratelimit({
      windowMs: 60 * 60 * 1000,
      max: 10,
      standardHeaders: true,
      legacyHeaders: false,
      skip: (req) => req.method !== 'POST',
    }),
  );

  app.use('/api/payments/webhook', express.raw({ type: 'application/json' }));

  app.use(
    ratelimit({
      windowMs: 60 * 1000,
      max: 100,
      standardHeaders: true,
      legacyHeaders: false,
    }),
  );

  app.enableShutdownHooks();
  await app.listen(process.env.PORT ?? 3000);
}

void bootstrap();
