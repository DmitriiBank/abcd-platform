import {
    Body,
    Controller, Delete,
    Get,
    HttpCode,
    HttpStatus,
    Param,
    Patch,
    Post
} from '@nestjs/common';
import {CourseService} from "./course.service";
import { CreateCourseDto } from './dto/create-course.dto';
import { ApiOperation } from '@nestjs/swagger';
import {Authorization} from "../common/decorators/authorization.decorator";
import { UpdateCourseDto } from './dto/update-course.dto';
import {Role} from "@prisma/client";

@Controller('courses')
export class CourseController {
    constructor(private readonly courseService: CourseService) {}


    @ApiOperation({ summary: 'Public courses list' })
    @Get()
    async findPublic() {
        return this.courseService.findPublic();
    }

    @ApiOperation({ summary: 'Public course by slug' })
    @Get(':slug')
    async findPublicBySlug(@Param('slug') slug: string) {
        return this.courseService.findPublicBySlug(slug);
    }

    @Authorization(Role.ADMIN)
    @Post()
    @HttpCode(HttpStatus.CREATED)
    async create(@Body() dto: CreateCourseDto) {
        return this.courseService.create(dto);
    }

    @Authorization(Role.ADMIN)
    @Patch(':id')
    async update(@Param('id') id: string, @Body() dto: UpdateCourseDto) {
        return this.courseService.update(id, dto);
    }

    @Authorization(Role.ADMIN)
    @Delete(':id')
    @HttpCode(HttpStatus.NO_CONTENT)
    async remove(@Param('id') id: string) {
        await this.courseService.remove(id);
    }
}
