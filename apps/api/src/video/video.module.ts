import { Module } from '@nestjs/common';
import { VideoService } from './video.service';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { VideoController } from './video.controller';
import { MockVideoProvider } from './providers/mock-video.provider';
import { AccessModule } from '../access/access.module';

@Module({
  imports: [ConfigModule, AccessModule],
  controllers: [VideoController],
  providers: [
    VideoService,
    MockVideoProvider,
    {
      provide: 'VIDEO_PROVIDER',
      inject: [ConfigService, MockVideoProvider],
      useFactory: (config: ConfigService, mock: MockVideoProvider) => {
        const provider = (
          config.get<string>('VIDEO_PROVIDER') || 'mock'
        ).toLowerCase();
        if (provider === 'mock') return mock;

        return mock;
      },
    },
  ],
  exports: [VideoService],
})
export class VideoModule {}
