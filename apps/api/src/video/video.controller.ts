import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { VideoService } from './video.service';
import { JwtGuard } from '../common/guards/auth.guard';
import { Authorization } from '../common/decorators/authorization.decorator';
import { CurrentUser } from '../common/decorators/authorized.decorator';
import { Role } from '@prisma/client';

@ApiTags('Video')
@UseGuards(JwtGuard)
@Controller('video')
export class VideoController {
  constructor(private readonly videoService: VideoService) {}

  @ApiOperation({ summary: 'Create video asset' })
  @Authorization(Role.ADMIN)
  @Post('assets')
  async create(@Body() body: { title: string }) {
    return this.videoService.createAsset(body.title);
  }

  @ApiOperation({ summary: 'Get raw playback info by assetId (admin only)' })
  @Authorization(Role.ADMIN)
  @Get('assets/:assetId/playback')
  playback(@Param('assetId') assetId: string) {
    return this.videoService.getPlayback(assetId);
  }

  @ApiOperation({ summary: 'Get playback info for a lesson (requires access)' })
  @Get('lessons/:lessonId/playback')
  playbackForLesson(
    @Param('lessonId') lessonId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.videoService.getPlaybackForLesson(userId, lessonId);
  }
}
