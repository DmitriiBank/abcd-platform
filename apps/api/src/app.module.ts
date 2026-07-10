import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { UserModule } from './user/user.module';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { CourseModule } from './course/course.module';
import { LessonModule } from './lesson/lesson.module';
import { PurchaseModule } from './purchase/purchase.module';
import { AccessModule } from './access/access.module';
import { VideoModule } from './video/video.module';
import { HealthModule } from './health/health.module';
import { AdminModule } from './admin/admin.module';
import { LeadModule } from './lead/lead.module';
import { envValidationSchema } from './config/env.validation';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validationSchema: envValidationSchema,
      validationOptions: {
        abortEarly: false,
      },
    }),
    PrismaModule,
    AuthModule,
    UserModule,
    CourseModule,
    LessonModule,
    PurchaseModule,
    AccessModule,
    VideoModule,
    HealthModule,
    AdminModule,
    LeadModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
