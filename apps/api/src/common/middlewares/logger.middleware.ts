import { NextFunction, Request, Response } from 'express';
import { logger } from '../logger/logger';
import { httpRequestDuration } from '../metrics/metrics';

/**
 * Collapse high-cardinality path segments (uuids, numeric ids) so that metric
 * labels and log routes stay bounded, e.g. /api/user/<uuid> -> /api/user/:id.
 */
function normalizeRoute(url: string): string {
  const path = url.split('?')[0];
  return path
    .replace(
      /\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi,
      '/:id',
    )
    .replace(/\/\d+/g, '/:id');
}

export function httpLogger(req: Request, res: Response, next: NextFunction) {
  const start = process.hrtime.bigint();

  res.on('finish', () => {
    const durationSec = Number(process.hrtime.bigint() - start) / 1e9;
    const route = normalizeRoute(req.originalUrl);
    const status = res.statusCode;

    httpRequestDuration.observe(
      { method: req.method, route, status },
      durationSec,
    );

    const level = status >= 500 ? 'error' : status >= 400 ? 'warn' : 'info';

    logger.log(level, 'http_request', {
      correlationId: req.correlationId,
      userId: req.user?.id,
      method: req.method,
      route,
      status,
      durationMs: Math.round(durationSec * 1000 * 100) / 100,
      ip: req.ip,
      userAgent: req.headers['user-agent'],
    });
  });

  next();
}
