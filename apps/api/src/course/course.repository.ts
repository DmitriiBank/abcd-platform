import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateCourseDto } from './dto/update-course.dto';
import { CreateCourseDto } from './dto/create-course.dto';

// Fields shown on a catalog card (list view).
const CARD_SELECT = {
  id: true,
  title: true,
  slug: true,
  subtitle: true,
  shortDescription: true,
  description: true,
  category: true,
  format: true,
  level: true,
  price: true,
  oldPrice: true,
  currency: true,
  isFree: true,
  coverImageUrl: true,
  createdAt: true,
} satisfies Prisma.CourseSelect;

@Injectable()
export class CourseRepository {
  constructor(private readonly prisma: PrismaService) {}

  /** Convert DTO shapes into Prisma input (ISO date string -> Date). */
  private toData<T extends { startDate?: string }>(dto: T) {
    const { startDate, ...rest } = dto;
    return {
      ...rest,
      ...(startDate ? { startDate: new Date(startDate) } : {}),
    };
  }

  async save(dto: CreateCourseDto) {
    return this.prisma.course.create({
      data: this.toData(dto) as Prisma.CourseCreateInput,
    });
  }

  async findAll() {
    return this.prisma.course.findMany({
      where: { isPublished: true },
      select: CARD_SELECT,
      orderBy: { createdAt: 'desc' },
    });
  }

  /** Full public course with pricing modules, packages and add-on services. */
  async findPublicBySlug(slug: string) {
    const course = await this.prisma.course.findUnique({
      where: { slug },
      include: {
        modules: { orderBy: { order: 'asc' } },
        packages: { orderBy: { order: 'asc' } },
        addOns: { orderBy: { order: 'asc' } },
      },
    });
    if (!course || !course.isPublished)
      throw new NotFoundException('Course not found');
    return course;
  }

  async update(id: string, dto: UpdateCourseDto) {
    const course = await this.findOne(id);
    if (dto.slug && dto.slug !== course.slug) {
      const exists = await this.prisma.course.findUnique({
        where: { slug: dto.slug },
      });
      if (exists) throw new ConflictException('Slug already exists');
    }

    return this.prisma.course.update({
      where: { id },
      data: this.toData(dto) as Prisma.CourseUpdateInput,
    });
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.course.delete({
      where: { id },
    });
  }

  async findOne(id: string) {
    const course = await this.prisma.course.findUnique({ where: { id } });
    if (!course) throw new NotFoundException('Course not found');
    return course;
  }
}
