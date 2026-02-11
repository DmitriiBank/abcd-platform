import {ConflictException, Injectable, NotFoundException} from '@nestjs/common';
import {PrismaService} from "../prisma/prisma.service";
import {CreateLessonDto} from "../lesson/dto/create-lesson.dto";
import {UpdateLessonDto} from "../lesson/dto/update-lesson.dto";
import {Prisma} from "@prisma/client";

@Injectable()
export class LessonService {
    constructor(private readonly prisma: PrismaService) {
    }

    async create(courseId: string, dto: CreateLessonDto) {
        const course = await this.prisma.course.findUnique({
            where: {id: courseId},
        });

        if (!course) {
            throw new NotFoundException('Course not found');
        }

        const lastLesson = await this.prisma.lesson.findFirst({
            where: {courseId},
            orderBy: {order: 'desc'},
        });

        const nextOrder = lastLesson ? lastLesson.order + 1 : 1;

        return this.prisma.lesson.create({
            data: {...dto, courseId, order: nextOrder}
        });
    }

    async findByCourse(courseId: string) {
        return this.prisma.lesson.findMany({
            where: {courseId},
            orderBy: {order: 'asc'},
        });
    }

    async update(courseId: string, id: string, dto: UpdateLessonDto) {
        await this.ensureLessonInCourse(courseId, id);
        return this.prisma.lesson.update({
            where: {id},
            data: dto,
        });
    }

    async remove(courseId: string, id: string) {
        await this.ensureLessonInCourse(courseId, id);
        return this.prisma.lesson.delete({
            where: {id},
        });
    }

    async move(id: string, toCourseId: string) {
        const lesson = await this.prisma.lesson.findUnique({
            where: { id },
            select: { id: true },
        });
        if (!lesson) throw new NotFoundException('Lesson not found');

        const course = await this.prisma.course.findUnique({
            where: { id: toCourseId },
            select: { id: true },
        });
        if (!course) throw new NotFoundException('Target course not found');

        const lastLesson = await this.prisma.lesson.findFirst({
            where: { courseId: toCourseId },
            orderBy: { order: 'desc' },
            select: { order: true },
        });

        const nextOrder = lastLesson ? lastLesson.order + 1 : 1;

        try {
            return await this.prisma.lesson.update({
                where: { id},
                data: {
                    courseId: toCourseId,
                    order: nextOrder,
                },
            });
        } catch (e) {
            if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002') {
                throw new ConflictException('Order conflict, try again');
            }
            throw e;
        }
    }


    private async ensureLessonInCourse(courseId: string, lessonId: string) {
        const lesson = await this.prisma.lesson.findUnique({
            where: {id: lessonId},
            select: {courseId: true},
        });

        if (!lesson || lesson.courseId !== courseId) {
            throw new NotFoundException('Lesson not found');
        }
    }

}
