import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

export class CreateLeadDto {
  @ApiProperty({ example: 'Иван Иванов' })
  @IsString()
  @IsNotEmpty({ message: 'Укажите имя' })
  @MaxLength(120)
  name: string;

  @ApiProperty({ example: '@ivan / ivan@mail.ru / +7 999 000-00-00' })
  @IsString()
  @IsNotEmpty({ message: 'Укажите контакт' })
  @MaxLength(200)
  contact: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  message?: string;

  @ApiPropertyOptional({ example: 'site_contact_form' })
  @IsOptional()
  @IsString()
  @MaxLength(60)
  source?: string;

  /** Honeypot: real users leave it empty; bots tend to fill every field. */
  @ApiPropertyOptional({ description: 'Anti-spam honeypot — leave empty' })
  @IsOptional()
  @IsString()
  @MaxLength(200)
  company?: string;
}
