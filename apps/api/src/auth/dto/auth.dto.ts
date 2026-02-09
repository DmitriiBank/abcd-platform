import { ApiProperty } from '@nestjs/swagger';

export class AuthResponse {
  @ApiProperty({
    description: 'JWT acess token',
    example:
      'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjJmNDc1NmQ3LTgwZDUtNDNlYS04OThjLTNkYWM3NmM1Mzc1ZSIsImlhdCI6MTc2OTAwMTAzOSwiZXhwIjoxNzY5MDA4MjM5fQ.vKn3oUSSIUDAfAPvg4aaAWkPqNhgrCI08SftMn3j_TU',
  })
  accessToken!: string;
}
