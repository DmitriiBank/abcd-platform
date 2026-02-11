import {
    BadRequestException, ConflictException,
    ForbiddenException,
    Injectable,
    NotFoundException
} from '@nestjs/common';
import {PrismaService} from "../prisma/prisma.service";
import {PaymentProvider, Prisma, PurchaseStatus} from "@prisma/client";


type ConfirmPayload = {
    purchaseId: string;
    status: PurchaseStatus | 'PAID' | 'FAILED' | 'CANCELED' | 'REFUNDED';
    providerPaymentId: string;
    provider: PaymentProvider | string;
}

@Injectable()
export class PurchaseService {
    constructor(private readonly prisma: PrismaService) {
    }


    async createPurchaseSession(userId: string, courseId: string) {
        if (!userId) throw new ForbiddenException('Unauthorized');

        const course = await this.prisma.course.findUnique({
            where: {id: courseId},
            select: {
                id: true,
                isFree: true,
                isPublished: true,
                price: true,
                title: true
            },
        })

        if (!course) throw new NotFoundException('Course not found');
        if (!course.isPublished) throw new NotFoundException('Course not found');

        if (course.isFree || course.price === 0) {
            throw new BadRequestException('Course is free');
        }

        const existingPurchase = await this.prisma.purchase.findUnique({
            where: {
                userId_courseId: {
                    userId,
                    courseId
                },
            }
        })

        if (existingPurchase?.status === 'PAID') {
            return {
                purchaseId: existingPurchase.id,
                status: existingPurchase.status,
                message: 'You have already purchased this course',
            }
        }

        if (existingPurchase?.status === 'PENDING') {
            return {
                purchaseId: existingPurchase.id,
                status: existingPurchase.status,
                message: 'Payment session already exists. Please complete the payment.',
            }
        }

        try {
            const purchase = await this.prisma.purchase.create({
                data: {
                    userId,
                    courseId,
                    amount: course.price,
                    currency: 'USD',
                    status: PurchaseStatus.PENDING,
                    provider: PaymentProvider.OTHER,
                },
                select: {
                    id: true,
                    status: true,
                    amount: true,
                    currency: true,
                    courseId: true,
                    createdAt: true,
                },

            })

            return {
                purchaseId: purchase.id,
                status: purchase.status,
                amount: purchase.amount,
                currency: purchase.currency,
            }
        } catch (e) {
            if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002') {
                throw new ConflictException('Purchase already exists');
            }
            throw e;
        }


    }

   async confirmPayment(payload: ConfirmPayload) {
        const purchaseId = payload.purchaseId;

        if (!purchaseId) throw new BadRequestException('purchaseId is required');

        const status = (payload.status ?? 'PAID') as PurchaseStatus;

        const purchase = await this.prisma.purchase.findUnique({
            where: {id: purchaseId},
            select: {
                id: true,
                status: true,
            }
        })

        if (!purchase) throw new NotFoundException('Purchase not found');

        if (purchase.status === PurchaseStatus.PAID && status === 'PENDING') {
            throw new BadRequestException('Invalid status transition');
        }

        return this.prisma.purchase.update({
            where: {id: purchaseId},
            data: {
                status,
                providerPaymentId: payload.providerPaymentId,
                provider: payload.provider as PaymentProvider,
            },
            select: {
                id: true,
                status: true,
                updatedAt: true,
                providerPaymentId: true,
            }
        })

    }

   async getMyPurchases(userId: string) {
        if (!userId) throw new ForbiddenException('Unauthorized');

        return this.prisma.purchase.findMany({
            where: {userId},
            orderBy: {createdAt: 'desc'},
            select: {
                id: true,
                status: true,
                amount: true,
                currency: true,
                createdAt: true,
                course: {
                    select: {
                        id: true,
                        title: true,
                        slug: true,
                        description: true,
                        price: true,
                        isFree: true
                    }
                }
            }
        })
    }
}
