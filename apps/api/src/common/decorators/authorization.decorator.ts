import { applyDecorators, UseGuards } from '@nestjs/common';
import { JwtGuard } from '../guards/auth.guard';
import {Role} from "@prisma/client";
import {Roles} from "./roles.decorator";
import {RolesGuard} from "../guards/roles.guard";

export function Authorization(...roles: Role[]) {
  return applyDecorators(
      Roles(...roles),
      UseGuards(JwtGuard, RolesGuard));
}
