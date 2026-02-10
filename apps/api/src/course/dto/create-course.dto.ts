import {ApiProperty, PartialType} from '@nestjs/swagger';
import {
    IsBoolean,
    IsEmail,
    IsInt,
    IsNotEmpty, IsOptional,
    IsString,
    MaxLength,
    Min
} from "class-validator";

export class CreateCourseDto {

    @ApiProperty({
        description: 'Course title',
        example: 'Full Arch Workflow in Exocad',
        maxLength: 100,
    })
    @IsString({ message: 'Title must be a string' })
    @IsNotEmpty({ message: 'Title cannot be empty' })
    @MaxLength(100, { message: 'Title must be less than 100 characters' })
    title: string;

    @ApiProperty({ example: 'full-arch-workflow' })
    @IsString()
    @IsNotEmpty()
    slug!: string;

    @ApiProperty({
        description: 'Course description',
        example: 'Step-by-step full arch design...',
        maxLength: 100,
    })
    @IsString({ message: 'Description must be a string' })
    @IsNotEmpty({ message: 'Description cannot be empty' })
    @MaxLength(100, { message: 'Description must be less than 100 characters' })
    description: string;

    @ApiProperty({
        description: 'Course price',
        example: 100,
    })
    @IsInt()
    @Min(0)
    price: number;

    @ApiProperty({ example: false, required: false })
    @IsOptional()
    @IsBoolean()
    isFree?: boolean;

    @ApiProperty({ example: false, required: false })
    @IsOptional()
    @IsBoolean()
    isPublished?: boolean;
}
