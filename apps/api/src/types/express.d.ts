import 'express';
import { Role } from '@prisma/client';

declare global {
  namespace Express {
    interface Request {
      correlationId?: string;
    }
    // Populated by JwtStrategy.validate()
    interface User {
      id: string;
      role: Role;
      tokenVersion?: number;
    }
  }
}
