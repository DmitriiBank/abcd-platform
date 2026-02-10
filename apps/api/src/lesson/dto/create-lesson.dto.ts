import {ApiProperty} from '@nestjs/swagger';
import {
    IsBoolean,
    IsEmail,
    IsInt,
    IsNotEmpty, IsOptional,
    IsString,
    MaxLength,
    Min
} from "class-validator";

export class CreateLessonDto {

    @ApiProperty({
        description: 'Lesson title',
        example: 'Design zirconia crown',
        maxLength: 100,
    })
    @IsString({ message: 'Title must be a string' })
    @IsNotEmpty({ message: 'Title cannot be empty' })
    @MaxLength(100, { message: 'Title must be less than 100 characters' })
    title: string;

    @ApiProperty({
        description: 'Lesson order',
        example: 100,
    })
    @IsInt({ message: 'Order must be an integer' })
    @Min(0, { message: 'Order must be >= 0' })
    order: number;

    @ApiProperty({
        description: 'Video-link',
        example: '',
    })
    @IsString({ message: 'Video-link must be a string' })
    @IsNotEmpty({ message: 'Video asset ID cannot be empty' })
    videoAssetId: string;

    @ApiProperty({ example: false, required: false })
    @IsOptional()
    @IsBoolean()
    isFree?: boolean;
}
