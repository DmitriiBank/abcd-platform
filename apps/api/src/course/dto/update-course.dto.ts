import {ApiProperty, PartialType} from '@nestjs/swagger';
import {IsEmail, IsNotEmpty, IsString, MaxLength} from "class-validator";
import {CreateCourseDto} from "./create-course.dto";

export class UpdateCourseDto extends PartialType(CreateCourseDto) {}
