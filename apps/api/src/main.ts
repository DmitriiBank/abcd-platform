import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import cookieParser from "cookie-parser";
import {ValidationPipe} from "@nestjs/common";
import {ResponseInterceptor} from "./common/interceptors/response.interceptor";
import {setupSwagger} from "./utils/swagger.util";
import {logger} from "./common/middlewares/logger.middleware";

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.use(cookieParser());

  app.useGlobalPipes(new ValidationPipe());

  app.setGlobalPrefix('api');

  app.useGlobalInterceptors(new ResponseInterceptor());

  // app.useGlobalFilters(new AllExceptionsFilter());

  setupSwagger(app);
  app.use(logger);

  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
