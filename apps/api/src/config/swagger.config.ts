import { DocumentBuilder } from '@nestjs/swagger';

export function getSwaggerConfig() {
  return new DocumentBuilder()
    .setTitle('Nest API Documentation')
    .setDescription('A simple and powerful REST API builder wuth NestJs')
    .setVersion('1.0')
    .addBearerAuth()
    .build();
}
