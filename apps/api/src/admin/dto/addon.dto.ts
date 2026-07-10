import { PartialType } from '@nestjs/swagger';
import {
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';

export class CreateAddOnDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(160)
  title: string;

  @IsInt()
  @Min(0)
  price: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  order?: number;
}

export class UpdateAddOnDto extends PartialType(CreateAddOnDto) {}
