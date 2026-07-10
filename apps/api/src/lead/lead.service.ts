import { Injectable, Logger } from '@nestjs/common';
import { LeadStatus, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationService } from '../notification/notification.service';
import { CreateLeadDto } from './dto/create-lead.dto';

@Injectable()
export class LeadService {
  private readonly logger = new Logger(LeadService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly notification: NotificationService,
  ) {}

  async create(dto: CreateLeadDto) {
    // Honeypot: silently accept bots without persisting or notifying.
    if (dto.company && dto.company.trim().length > 0) {
      this.logger.warn('[lead:spam] honeypot triggered');
      return { id: null, status: 'NEW', accepted: true };
    }

    const lead = await this.prisma.lead.create({
      data: {
        name: dto.name,
        contact: dto.contact,
        message: dto.message,
        source: dto.source ?? 'site',
      },
    });

    // Fire-and-forget: notifications must never block or fail the request.
    void this.notification.leadCreated(lead);

    return { id: lead.id, status: lead.status, accepted: true };
  }

  list(status?: LeadStatus) {
    const where: Prisma.LeadWhereInput = status ? { status } : {};
    return this.prisma.lead.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });
  }

  async updateStatus(id: string, status: LeadStatus) {
    return this.prisma.lead.update({ where: { id }, data: { status } });
  }
}
