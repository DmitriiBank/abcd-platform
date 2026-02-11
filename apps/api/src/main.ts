import {NestFactory} from '@nestjs/core';
import {AppModule} from './app.module';
import cookieParser from "cookie-parser";
import {ValidationPipe} from "@nestjs/common";
import {ResponseInterceptor} from "./common/interceptors/response.interceptor";
import {setupSwagger} from "./utils/swagger.util";
import {logger} from "./common/middlewares/logger.middleware";
import {AllExceptionsFilter} from "./common/filters/all-exceptions.filter";
import helmet from "helmet";
import ratelimit from "express-rate-limit";

async function bootstrap() {
    const app = await NestFactory.create(AppModule);

    app.use(cookieParser());

    app.useGlobalPipes(new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
    }));

    app.setGlobalPrefix('api');

    app.useGlobalInterceptors(new ResponseInterceptor());

    app.useGlobalFilters(new AllExceptionsFilter());

    setupSwagger(app);

    app.use(helmet());
    app.enableCors({
        origin: process.env.CORS_ORIGIN?.split(',') || true,
        credentials: true,
    });

    app.use(ratelimit({
        windowMs: 60 * 1000,
        max: 100,
    }))
    app.use(logger);

    await app.listen(process.env.PORT ?? 3000);
}

bootstrap();
