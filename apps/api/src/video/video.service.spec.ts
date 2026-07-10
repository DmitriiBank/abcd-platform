import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { VideoService } from './video.service';
import { VIDEO_PROVIDER } from './video.constants';
import { PrismaService } from '../prisma/prisma.service';
import { AccessService } from '../access/access.service';

describe('VideoService', () => {
  let service: VideoService;
  let provider: { createAsset: jest.Mock; getPayback: jest.Mock };
  let prisma: { lesson: { findUnique: jest.Mock } };
  let access: { canWatchLesson: jest.Mock };

  beforeEach(async () => {
    provider = { createAsset: jest.fn(), getPayback: jest.fn() };
    prisma = { lesson: { findUnique: jest.fn() } };
    access = { canWatchLesson: jest.fn() };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        VideoService,
        { provide: VIDEO_PROVIDER, useValue: provider },
        { provide: PrismaService, useValue: prisma },
        { provide: AccessService, useValue: access },
      ],
    }).compile();

    service = module.get(VideoService);
  });

  afterEach(() => jest.clearAllMocks());

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('delegates createAsset to the provider', async () => {
    provider.createAsset.mockResolvedValue({ assetId: 'a1' });

    await service.createAsset('Title');

    expect(provider.createAsset).toHaveBeenCalledWith({ title: 'Title' });
  });

  describe('getPlaybackForLesson', () => {
    it('checks access before returning playback', async () => {
      access.canWatchLesson.mockResolvedValue(true);
      prisma.lesson.findUnique.mockResolvedValue({ videoAssetId: 'asset-1' });
      provider.getPayback.mockResolvedValue({ playbackId: 'pb-1' });

      const result = await service.getPlaybackForLesson('u1', 'l1');

      expect(access.canWatchLesson).toHaveBeenCalledWith('u1', 'l1');
      expect(provider.getPayback).toHaveBeenCalledWith({ assetId: 'asset-1' });
      expect(result).toEqual({ playbackId: 'pb-1' });
    });

    it('does not return playback when access is denied', async () => {
      access.canWatchLesson.mockRejectedValue(new Error('denied'));

      await expect(service.getPlaybackForLesson('u1', 'l1')).rejects.toThrow(
        'denied',
      );
      expect(provider.getPayback).not.toHaveBeenCalled();
    });

    it('throws NotFoundException when the lesson vanished after the access check', async () => {
      access.canWatchLesson.mockResolvedValue(true);
      prisma.lesson.findUnique.mockResolvedValue(null);

      await expect(
        service.getPlaybackForLesson('u1', 'l1'),
      ).rejects.toBeInstanceOf(NotFoundException);
      expect(provider.getPayback).not.toHaveBeenCalled();
    });
  });
});
