import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { PurchaseService } from './purchase.service';
import { CurrentUser } from '../common/decorators/authorized.decorator';
import { Authorization } from '../common/decorators/authorization.decorator';
import { Role } from '@prisma/client';

@Controller()
export class PurchaseController {
    constructor(private readonly purchaseService: PurchaseService) {}

    @Authorization(Role.USER)
    @ApiOperation({ summary: 'Create Purchase Session' })
    @Post('courses/:courseId/purchase')
    async createPurchaseSession(
        @CurrentUser('id') userId: string,
        @Param('courseId') courseId: string,
    ) {
        return this.purchaseService.createPurchaseSession(userId, courseId);
    }

    @ApiOperation({ summary: 'Payment confirm (webhook)' })
    @Post('payments/webhook')
    async confirmPayment(@Body() payload: any) {
        return this.purchaseService.confirmPayment(payload);
    }

    @Authorization(Role.USER)
    @ApiOperation({ summary: 'My purchases' })
    @Get('purchases/me')
    async getMyPurchases(@CurrentUser('id') userId: string) {
        return this.purchaseService.getMyPurchases(userId);
    }
}