import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { Authorization } from '../common/decorators/authorization.decorator';
import { AdminCatalogService } from './admin-catalog.service';
import { CreateModuleDto, UpdateModuleDto } from './dto/module.dto';
import { CreatePackageDto, UpdatePackageDto } from './dto/package.dto';
import { CreateAddOnDto, UpdateAddOnDto } from './dto/addon.dto';

@ApiTags('Admin')
@Authorization(Role.ADMIN)
@Controller('admin')
export class AdminCatalogController {
  constructor(private readonly service: AdminCatalogService) {}

  @ApiOperation({ summary: 'List all courses (incl. unpublished)' })
  @Get('courses')
  listCourses() {
    return this.service.listCourses();
  }

  @ApiOperation({ summary: 'Full course with catalog relations by id' })
  @Get('courses/:id')
  getCourse(@Param('id') id: string) {
    return this.service.getCourse(id);
  }

  // Modules
  @Post('courses/:courseId/modules')
  @HttpCode(HttpStatus.CREATED)
  createModule(
    @Param('courseId') courseId: string,
    @Body() dto: CreateModuleDto,
  ) {
    return this.service.createModule(courseId, dto);
  }

  @Patch('modules/:id')
  updateModule(@Param('id') id: string, @Body() dto: UpdateModuleDto) {
    return this.service.updateModule(id, dto);
  }

  @Delete('modules/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  removeModule(@Param('id') id: string) {
    return this.service.removeModule(id);
  }

  // Packages
  @Post('courses/:courseId/packages')
  @HttpCode(HttpStatus.CREATED)
  createPackage(
    @Param('courseId') courseId: string,
    @Body() dto: CreatePackageDto,
  ) {
    return this.service.createPackage(courseId, dto);
  }

  @Patch('packages/:id')
  updatePackage(@Param('id') id: string, @Body() dto: UpdatePackageDto) {
    return this.service.updatePackage(id, dto);
  }

  @Delete('packages/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  removePackage(@Param('id') id: string) {
    return this.service.removePackage(id);
  }

  // Add-ons
  @Post('courses/:courseId/addons')
  @HttpCode(HttpStatus.CREATED)
  createAddOn(
    @Param('courseId') courseId: string,
    @Body() dto: CreateAddOnDto,
  ) {
    return this.service.createAddOn(courseId, dto);
  }

  @Patch('addons/:id')
  updateAddOn(@Param('id') id: string, @Body() dto: UpdateAddOnDto) {
    return this.service.updateAddOn(id, dto);
  }

  @Delete('addons/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  removeAddOn(@Param('id') id: string) {
    return this.service.removeAddOn(id);
  }
}
