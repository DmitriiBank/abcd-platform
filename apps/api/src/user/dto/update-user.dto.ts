import {ApiProperty, PartialType} from '@nestjs/swagger';
import {IsEmail, IsNotEmpty, IsString, MaxLength} from "class-validator";

export class UpdateUserDto {
    @ApiProperty({
        description: 'User name',
        example: 'John Doe',
        maxLength: 50,
    })
    @IsString({ message: 'Name must be a string' })
    @IsNotEmpty({ message: 'Name cannot be empty' })
    @MaxLength(50, { message: 'Name must be less than 50 characters' })
    name!: string;

    @ApiProperty({
        description: 'User email',
        example: 'example@gmail.com',
    })
    @IsString({ message: 'Email must be a string' })
    @IsNotEmpty({ message: 'Email cannot be empty' })
    @IsEmail({}, { message: "Email doesn't correct" })
    email!: string;
}
