import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
} from '@nestjs/common';
import { Response, Request } from 'express';
import { logger } from '../logger/logger';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const context = host.switchToHttp();
    const request: Request = context.getRequest();
    const response: Response = context.getResponse();

    const status =
      exception instanceof HttpException ? exception.getStatus() : 500;

    const message =
      exception instanceof HttpException
        ? exception.message
        : 'Internal Server Error';

    const correlationId = request.correlationId || 'unknown';

    const meta = {
      correlationId,
      userId: request.user?.id || 'anonymous',
      method: request.method,
      path: request.url,
      ip: request.ip,
      status,
      // full stack trace stays server-side only
      stack: exception instanceof Error ? exception.stack : String(exception),
    };

    if (status >= 500) {
      logger.error(message, meta);
    } else if (status >= 400) {
      logger.warn(message, meta);
    } else {
      logger.debug(message, meta);
    }

    response.status(status).json({
      status: status >= 400 ? 'ERROR' : 'OK',
      message,
      timestamp: new Date().toISOString(),
      path: request.url,
      ...(process.env.NODE_ENV === 'development' && {
        correlationId,
        stack: exception instanceof Error ? exception.stack : null,
      }),
    });
  }
}
