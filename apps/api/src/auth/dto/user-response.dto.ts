import { ApiProperty } from '@nestjs/swagger';

export class UserResponseDto {
  @ApiProperty({
    description: 'User Id',
    example: '2f4756d7-80d5-43ea-898c-3dac76c5375e',
  })
  id!: string;
  @ApiProperty({
    description: 'User email',
    example: 'example@gmail.com',
  })
  email!: string;
  @ApiProperty({
    description: 'User name',
    example: 'John Doe',
  })
  name!: string;
}
