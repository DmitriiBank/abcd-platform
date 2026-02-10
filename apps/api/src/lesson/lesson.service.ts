import {ConflictException, Injectable, NotFoundException} from '@nestjs/common';
import {PrismaService} from "../prisma/prisma.service";
import {CreateLessonDto} from "../lesson/dto/create-lesson.dto";
import {UpdateLessonDto} from "../lesson/dto/update-lesson.dto";

@Injectable()
export class LessonService {
    constructor(private readonly prisma: PrismaService) {
    }

    async create(courseId: string, dto: CreateLessonDto) {
       return this.prisma.lesson.create({
            data: {...dto, courseId}
        });
    }

    async findByCourse(courseId: string) {
        return this.prisma.lesson.findMany({
            where: { courseId },
            orderBy: { order: 'asc' },
        });
    }

    async update( id: string, dto: UpdateLessonDto) {
        return this.prisma.lesson.update({
            where: {id},
            data: dto,
        });
    }

    async remove(id: string) {
        return this.prisma.lesson.delete({
            where: {id},
        });
    }

}
