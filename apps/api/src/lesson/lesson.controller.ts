import {
    Body,
    Controller,
    Delete,
    Get,
    Param,
    Patch,
    Post
} from '@nestjs/common';
import { LessonService } from './lesson.service';
import { Authorization } from 'src/common/decorators/authorization.decorator';
import { CreateLessonDto } from './dto/create-lesson.dto';
import {UpdateLessonDto} from "./dto/update-lesson.dto";

@Controller('courses/:courseId/lessons')
export class LessonController {
    constructor(private readonly lessonService: LessonService) {}

    @Authorization('ADMIN')
    @Post()
    create(@Param('courseId') courseId: string,
    @Body() dto: CreateLessonDto) {
        return this.lessonService.create(courseId, dto);
    }

    @Get()
    findByCourse(@Param('courseId') courseId: string) {
        return this.lessonService.findByCourse(courseId);
    }

    @Authorization('ADMIN')
    @Patch(':id')
    update(
        @Param('id') id: string,
        @Body() dto: UpdateLessonDto,
    ) {
        return this.lessonService.update(id, dto);
    }

    @Authorization('ADMIN')
    @Delete(':id')
    remove(@Param('id') id: string) {
        return this.lessonService.remove(id);
    }
}
