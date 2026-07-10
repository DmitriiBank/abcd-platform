import { Injectable } from '@nestjs/common';
import {
  VideoAsset,
  VideoProvider,
} from '../interfaces/video-provider.interface';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class MockVideoProvider implements VideoProvider {
  private store = new Map<string, VideoAsset>();

  constructor(private readonly config: ConfigService) {}

  createAsset(_input: { title: string }): Promise<VideoAsset> {
    const assetId = `mock_asset-${crypto.randomUUID()}`;
    const playbackId = `mock_playback-${crypto.randomUUID()}`;
    const asset: VideoAsset = {
      assetId,
      playbackId,
      status: 'ready',
    };
    this.store.set(assetId, asset);
    return Promise.resolve(asset);
  }
  getPayback(input: { assetId: string }): Promise<{
    playbackId: string;
    playbackUrl: string;
    status: VideoAsset['status'];
  }> {
    const asset = this.store.get(input.assetId);

    const playbackId = asset?.playbackId ?? `mock_playback-${input.assetId}`;
    const status = asset?.status ?? 'ready';

    const publicUrl =
      this.config.get<string>('APP_PUBLIC_URL') || 'http://localhost:3000';
    return Promise.resolve({
      playbackId,
      status,
      playbackUrl: `${publicUrl}/mock-video/${playbackId}.m3u8`,
    });
  }
}
