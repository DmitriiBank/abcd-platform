import { NextFunction, Request, Response } from 'express';
import { v4 as uuid } from 'uuid';

export function correlationIdMiddleware(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const header = req.headers['x-correlation-id'];
  const correlationId = (Array.isArray(header) ? header[0] : header) || uuid();

  req.correlationId = correlationId;
  res.setHeader('x-correlation-id', correlationId);

  next();
}
