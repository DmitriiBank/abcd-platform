import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { VideoProvider } from './interfaces/video-provider.interface';
import { VIDEO_PROVIDER } from './video.constants';
import { PrismaService } from '../prisma/prisma.service';
import { AccessService } from '../access/access.service';

@Injectable()
export class VideoService {
  constructor(
    @Inject(VIDEO_PROVIDER) private readonly provider: VideoProvider,
    private readonly prisma: PrismaService,
    private readonly accessService: AccessService,
  ) {}

  createAsset(title: string) {
    return this.provider.createAsset({ title });
  }

  getPlayback(assetId: string) {
    return this.provider.getPayback({ assetId });
  }

  async getPlaybackForLesson(userId: string, lessonId: string) {
    await this.accessService.canWatchLesson(userId, lessonId);

    const lesson = await this.prisma.lesson.findUnique({
      where: { id: lessonId },
      select: { videoAssetId: true },
    });

    if (!lesson) {
      throw new NotFoundException('Lesson not found');
    }

    return this.provider.getPayback({ assetId: lesson.videoAssetId });
  }
}
