import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class AppService {
  constructor(private readonly configService: ConfigService) {}

  getRootInfo() {
    const frontendUrl = this.getFrontendUrl();
    const apiBaseUrl = this.configService.get<string>('APP_PUBLIC_URL');

    return {
      status: 'ok',
      service: 'ABCD API',
      message: frontendUrl
        ? 'Open the frontend app using the URL below.'
        : 'API is running. Use the frontend app or /api endpoints.',
      frontendUrl,
      api: {
        baseUrl: apiBaseUrl ?? null,
        docs: apiBaseUrl ? `${apiBaseUrl}/api/docs` : '/api/docs',
        health: '/health',
        ready: '/ready',
      },
    };
  }

  private getFrontendUrl() {
    const corsOrigin = this.configService.get<string>('CORS_ORIGIN');

    if (!corsOrigin) {
      return null;
    }

    const firstOrigin = corsOrigin
      .split(',')
      .map((origin) => origin.trim())
      .find(Boolean);

    return firstOrigin ?? null;
  }
}
