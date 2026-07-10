import {
  BadRequestException,
  Controller,
  Get,
  Headers,
  Param,
  Post,
  Req,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { PurchaseService } from './purchase.service';
import { CurrentUser } from '../common/decorators/authorized.decorator';
import { Authorization } from '../common/decorators/authorization.decorator';
import { Role } from '@prisma/client';

@Controller('payments')
export class PurchaseController {
  constructor(private readonly purchaseService: PurchaseService) {}

  @Authorization(Role.USER)
  @ApiOperation({ summary: 'Create Purchase Session' })
  @Post('courses/:courseId/purchase')
  async createPurchaseSession(
    @CurrentUser('id') userId: string,
    @Param('courseId') courseId: string,
    @Headers('idempotency-key') idempotencyKey: string,
  ) {
    return this.purchaseService.createPurchaseSession(
      userId,
      courseId,
      idempotencyKey,
    );
  }

  @ApiOperation({ summary: 'Payment webhook' })
  @Post('webhook')
  async confirmPayment(
    @Req() req: Request,
    @Headers('stripe-signature') signature: string,
  ) {
    if (!req.body || !(req.body instanceof Buffer)) {
      throw new BadRequestException('Invalid raw body');
    }
    return this.purchaseService.confirmPayment(req.body, signature);
  }

  @Authorization(Role.USER)
  @ApiOperation({ summary: 'My purchases' })
  @Get('purchases/me')
  async getMyPurchases(@CurrentUser('id') userId: string) {
    return this.purchaseService.getMyPurchases(userId);
  }
}
