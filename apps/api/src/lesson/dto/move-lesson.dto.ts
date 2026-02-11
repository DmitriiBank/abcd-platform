import {ApiProperty, PartialType} from '@nestjs/swagger';
import {IsEmail, IsNotEmpty, IsString, MaxLength} from "class-validator";
import {CreateLessonDto} from "./create-lesson.dto";

export class MoveLessonDto extends PartialType(CreateLessonDto) {
    @ApiProperty({
        description: 'Course ID for move',
        example: 'dd7f31c2-6a6f-4d1f-b1b8-aa3b3da3d374',
    })
    @IsString({ message: 'Course ID must be a string' })
    @IsNotEmpty({ message: 'Course ID cannot be empty' })
    toCourseId: string;
}
