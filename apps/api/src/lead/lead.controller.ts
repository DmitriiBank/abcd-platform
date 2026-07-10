import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { LeadStatus, Role } from '@prisma/client';
import { Authorization } from '../common/decorators/authorization.decorator';
import { LeadService } from './lead.service';
import { CreateLeadDto } from './dto/create-lead.dto';
import { UpdateLeadStatusDto } from './dto/update-lead-status.dto';

@ApiTags('Leads')
@Controller('leads')
export class LeadController {
  constructor(private readonly leadService: LeadService) {}

  @ApiOperation({ summary: 'Submit a lead from the site (public)' })
  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Body() dto: CreateLeadDto) {
    return this.leadService.create(dto);
  }

  @ApiOperation({ summary: 'List leads (admin)' })
  @Authorization(Role.ADMIN)
  @Get()
  list(@Query('status') status?: LeadStatus) {
    return this.leadService.list(status);
  }

  @ApiOperation({ summary: 'Update lead status (admin)' })
  @Authorization(Role.ADMIN)
  @Patch(':id/status')
  updateStatus(@Param('id') id: string, @Body() dto: UpdateLeadStatusDto) {
    return this.leadService.updateStatus(id, dto.status);
  }
}
