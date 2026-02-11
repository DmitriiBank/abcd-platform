import {ApiProperty} from '@nestjs/swagger';
import {
    IsBoolean,
    IsNotEmpty,
    IsOptional,
    IsString,
    MaxLength
} from "class-validator";
import {Type} from "class-transformer";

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
        description: 'Video-link',
        example: '',
    })
    @IsString({ message: 'Video-link must be a string' })
    @IsNotEmpty({ message: 'Video asset ID cannot be empty' })
    videoAssetId: string;

    @ApiProperty({ example: false, required: false })
    @IsOptional()
    @Type(() => Boolean)
    @IsBoolean()
    isFree?: boolean;
}
