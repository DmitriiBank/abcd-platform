import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Request } from 'express';
import { map, Observable } from 'rxjs';

/** Operational endpoints that must return their raw body (probes / Prometheus). */
const UNWRAPPED_PATHS = ['/health', '/ready', '/metrics'];

@Injectable()
export class ResponseInterceptor implements NestInterceptor {
  intercept(
    context: ExecutionContext,
    next: CallHandler<any>,
  ): Observable<any> {
    const request = context.switchToHttp().getRequest<Request>();
    const path = request.path;

    if (UNWRAPPED_PATHS.includes(path)) {
      return next.handle();
    }

    return next.handle().pipe(
      map((data: unknown) => ({
        status: 'OK',
        data,
      })),
    );
  }
}
