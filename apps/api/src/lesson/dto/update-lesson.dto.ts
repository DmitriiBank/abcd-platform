import {ApiProperty, PartialType} from '@nestjs/swagger';
import {IsEmail, IsNotEmpty, IsString, MaxLength} from "class-validator";
import {CreateLessonDto} from "./create-lesson.dto";

export class UpdateLessonDto extends PartialType(CreateLessonDto) {
}
