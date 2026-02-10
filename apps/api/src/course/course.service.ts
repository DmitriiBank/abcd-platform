import {ConflictException, Injectable, NotFoundException} from '@nestjs/common';
import {PrismaService} from "../prisma/prisma.service";
import {UpdateUserDto} from "../user/dto/update-user.dto";
import {UpdateCourseDto} from "./dto/update-course.dto";
import {CreateCourseDto} from "./dto/create-course.dto";

@Injectable()
export class CourseService {
    constructor(private readonly prisma: PrismaService) {
    }

    async create(dto: CreateCourseDto) {
        const exists = await this.prisma.course.findUnique({where: {slug: dto.slug}});
        if (exists) throw new ConflictException('Slug already exists');
        return this.prisma.course.create({
            data: dto
        });
    }

    async findPublic() {
        return this.prisma.course.findMany({
            where: {isPublished: true},
            select: {
                id: true,
                title: true,
                slug: true,
                description: true,
                price: true,
                isFree: true,
                createdAt: true,
            },
            orderBy: {createdAt: 'desc'},
        });
    }

    async findPublicBySlug(slug: string) {
        const course = await this.prisma.course.findUnique({
            where: {slug},
            select: {
                id: true,
                title: true,
                slug: true,
                description: true,
                price: true,
                isFree: true,
                isPublished: true,
                createdAt: true,
            },
        });
        if (!course || !course.isPublished) throw new NotFoundException('Course not found');
        return course;
    }

    async update(id: string, dto: UpdateCourseDto) {
        const course = await this.findOne(id);
        if (dto.slug && dto.slug !== course.slug) {
            const exists = await this.prisma.course.findUnique({where: {slug: dto.slug}});
            if (exists) throw new ConflictException('Slug already exists');
        }

        return this.prisma.course.update({
            where: {id},
            data: dto,
        });
    }

    async remove(id: string) {
        await this.findOne(id);
        return this.prisma.course.delete({
            where: {id},
        });
    }

    async findOne(id: string) {
        const course = await this.prisma.course.findUnique({where: {id}});
        if (!course) throw new NotFoundException('Course not found');
        return course;
    }
}
