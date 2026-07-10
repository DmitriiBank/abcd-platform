import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateModuleDto, UpdateModuleDto } from './dto/module.dto';
import { CreatePackageDto, UpdatePackageDto } from './dto/package.dto';
import { CreateAddOnDto, UpdateAddOnDto } from './dto/addon.dto';

@Injectable()
export class AdminCatalogService {
  constructor(private readonly prisma: PrismaService) {}

  private duplicate(e: unknown): boolean {
    return (
      e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002'
    );
  }

  private async ensureCourse(courseId: string) {
    const course = await this.prisma.course.findUnique({
      where: { id: courseId },
      select: { id: true },
    });
    if (!course) throw new NotFoundException('Course not found');
  }

  // --- Courses ---

  listCourses() {
    return this.prisma.course.findMany({
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        title: true,
        slug: true,
        price: true,
        currency: true,
        isPublished: true,
        isFree: true,
        updatedAt: true,
        _count: { select: { modules: true, packages: true, addOns: true } },
      },
    });
  }

  async getCourse(id: string) {
    const course = await this.prisma.course.findUnique({
      where: { id },
      include: {
        modules: { orderBy: { order: 'asc' } },
        packages: { orderBy: { order: 'asc' } },
        addOns: { orderBy: { order: 'asc' } },
      },
    });
    if (!course) throw new NotFoundException('Course not found');
    return course;
  }

  // --- Modules ---

  async createModule(courseId: string, dto: CreateModuleDto) {
    await this.ensureCourse(courseId);
    try {
      return await this.prisma.courseModule.create({
        data: { ...dto, courseId },
      });
    } catch (e) {
      if (this.duplicate(e))
        throw new ConflictException('Module slug or order already exists');
      throw e;
    }
  }

  async updateModule(id: string, dto: UpdateModuleDto) {
    await this.getModule(id);
    try {
      return await this.prisma.courseModule.update({
        where: { id },
        data: dto,
      });
    } catch (e) {
      if (this.duplicate(e))
        throw new ConflictException('Module slug or order already exists');
      throw e;
    }
  }

  async removeModule(id: string) {
    await this.getModule(id);
    await this.prisma.courseModule.delete({ where: { id } });
  }

  private async getModule(id: string) {
    const m = await this.prisma.courseModule.findUnique({ where: { id } });
    if (!m) throw new NotFoundException('Module not found');
    return m;
  }

  // --- Packages ---

  async createPackage(courseId: string, dto: CreatePackageDto) {
    await this.ensureCourse(courseId);
    try {
      return await this.prisma.coursePackage.create({
        data: { ...dto, courseId },
      });
    } catch (e) {
      if (this.duplicate(e))
        throw new ConflictException('Package slug already exists');
      throw e;
    }
  }

  async updatePackage(id: string, dto: UpdatePackageDto) {
    await this.getPackage(id);
    try {
      return await this.prisma.coursePackage.update({
        where: { id },
        data: dto,
      });
    } catch (e) {
      if (this.duplicate(e))
        throw new ConflictException('Package slug already exists');
      throw e;
    }
  }

  async removePackage(id: string) {
    await this.getPackage(id);
    await this.prisma.coursePackage.delete({ where: { id } });
  }

  private async getPackage(id: string) {
    const p = await this.prisma.coursePackage.findUnique({ where: { id } });
    if (!p) throw new NotFoundException('Package not found');
    return p;
  }

  // --- Add-ons ---

  async createAddOn(courseId: string, dto: CreateAddOnDto) {
    await this.ensureCourse(courseId);
    return this.prisma.addOnService.create({ data: { ...dto, courseId } });
  }

  async updateAddOn(id: string, dto: UpdateAddOnDto) {
    await this.getAddOn(id);
    return this.prisma.addOnService.update({ where: { id }, data: dto });
  }

  async removeAddOn(id: string) {
    await this.getAddOn(id);
    await this.prisma.addOnService.delete({ where: { id } });
  }

  private async getAddOn(id: string) {
    const a = await this.prisma.addOnService.findUnique({ where: { id } });
    if (!a) throw new NotFoundException('Add-on not found');
    return a;
  }
}
