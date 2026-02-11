import {ForbiddenException, Injectable} from '@nestjs/common';
import {PrismaService} from "../prisma/prisma.service";

@Injectable()
export class AccessService {
    constructor(private readonly prisma: PrismaService) {
    }

    async canAccessCourse(
        userId: string,
        courseId: string,
    ): Promise<boolean> {
        const course = await this.prisma.course.findUnique({
            where: {
                id: courseId,
            },
            select: {
                isFree: true,
                purchases: {
                    where: {
                        userId,
                        status: 'PAID'
                    },
                    select: {id: true}
                }
            }
        });

        if (!course) {
            throw new ForbiddenException('Course not found');
        }

        if (course.isFree) {
            return true;
        }

        return course.purchases.length > 0;
    }

    async canWatchLesson(
        userId: string,
        lessonId: string,
    ): Promise<boolean> {
        const lesson = await this.prisma.lesson.findUnique({
            where: {id: lessonId},
            select: {
                isFree: true,
                course: {
                    select: {
                        id: true,
                        isFree: true,
                        purchases: {
                            where: {userId,
                            status: 'PAID'},
                            select: {id: true},
                        },
                    },
                },
            },
        });

        if (!lesson) {
            throw new ForbiddenException('Lesson not found');
        }

        if (lesson.isFree) {
            return true;
        }

        if (lesson.course.isFree) {
            return true;
        }

        const hasPurchase = lesson.course.purchases.length > 0;

        if (!hasPurchase) {
            throw new ForbiddenException('Access denied');
        }

        return true;
    }
}
