import { ConfigService } from '@nestjs/config';
import { JwtModuleOptions } from '@nestjs/jwt';

export function getJwtConfig(configService: ConfigService): JwtModuleOptions {
  return {
    secret: configService.getOrThrow('JWT_ACCESS_SECRET'),
    signOptions: {
      expiresIn: configService.getOrThrow('JWT_ACCESS_TOKEN_TTL'),
    },
    verifyOptions: {
      algorithms: ['HS256'],
      ignoreExpiration: false,
    },
  };
}
