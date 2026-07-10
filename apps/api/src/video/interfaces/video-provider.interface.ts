export type VideoAsset = {
  assetId: string;
  playbackId: string;
  status: 'ready' | 'preparing' | 'failed';
};

export interface VideoProvider {
  createAsset(input: { title: string }): Promise<VideoAsset>;

  getPayback(input: { assetId: string }): Promise<{
    playbackId: string;
    playbackUrl: string;
    status: VideoAsset['status'];
  }>;
}
