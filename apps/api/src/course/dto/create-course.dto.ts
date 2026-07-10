import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsArray,
  IsBoolean,
  IsEnum,
  IsInt,
  IsISO8601,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';
import { CourseFormat, CourseLevel } from '@prisma/client';

export class CreateCourseDto {
  @ApiProperty({
    description: 'Course title',
    example: 'Цифровое моделирование в Exocad',
    maxLength: 200,
  })
  @IsString({ message: 'Title must be a string' })
  @IsNotEmpty({ message: 'Title cannot be empty' })
  @MaxLength(200, { message: 'Title must be less than 200 characters' })
  title: string;

  @ApiProperty({ example: 'exocad-digital-modeling' })
  @IsString()
  @IsNotEmpty()
  slug!: string;

  @ApiProperty({
    description: 'Course description',
    example:
      'Онлайн-обучение цифровому моделированию ортопедических конструкций…',
    maxLength: 2000,
  })
  @IsString({ message: 'Description must be a string' })
  @IsNotEmpty({ message: 'Description cannot be empty' })
  @MaxLength(2000, { message: 'Description must be less than 2000 characters' })
  description: string;

  @ApiProperty({
    description: 'Price in minor currency units',
    example: 5500000,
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

  // --- Маркетинговые поля прайс-листа ---

  @ApiPropertyOptional({ example: 'START · PRO · MASTER' })
  @IsOptional()
  @IsString()
  @MaxLength(200)
  subtitle?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(400)
  shortDescription?: string;

  @ApiPropertyOptional({ example: 'CAD/CAM' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  category?: string;

  @ApiPropertyOptional({ enum: CourseFormat })
  @IsOptional()
  @IsEnum(CourseFormat)
  format?: CourseFormat;

  @ApiPropertyOptional({ enum: CourseLevel })
  @IsOptional()
  @IsEnum(CourseLevel)
  level?: CourseLevel;

  @ApiPropertyOptional({ example: 'ru' })
  @IsOptional()
  @IsString()
  @MaxLength(10)
  language?: string;

  @ApiPropertyOptional({ example: 'RUB' })
  @IsOptional()
  @IsString()
  @MaxLength(10)
  currency?: string;

  @ApiPropertyOptional({ example: 72 })
  @IsOptional()
  @IsInt()
  @Min(0)
  durationHours?: number;

  @ApiPropertyOptional({ example: 'До 3 человек' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  groupSize?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(500)
  coverImageUrl?: string;

  @ApiPropertyOptional({
    description: 'Old price in minor units',
    example: 20500000,
  })
  @IsOptional()
  @IsInt()
  @Min(0)
  oldPrice?: number;

  @ApiPropertyOptional({ example: 'Спец-цена первого потока' })
  @IsOptional()
  @IsString()
  @MaxLength(200)
  discountLabel?: string;

  @ApiPropertyOptional({ example: '2026-09-01T00:00:00.000Z' })
  @IsOptional()
  @IsISO8601()
  startDate?: string;

  @ApiPropertyOptional({ type: [Object], description: '[{ who, what }]' })
  @IsOptional()
  @IsArray()
  audience?: unknown[];

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  outcomes?: string[];

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  includes?: string[];

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  requirements?: string[];

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  paymentTerms?: string[];
}
