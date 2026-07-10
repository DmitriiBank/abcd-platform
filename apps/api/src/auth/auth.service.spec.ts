import { Test, TestingModule } from '@nestjs/testing';
import {
  ConflictException,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { Response, Request } from 'express';
import * as argon2 from 'argon2';
import { AuthService } from './auth.service';
import { PrismaService } from '../prisma/prisma.service';

jest.mock('argon2');

const mockedArgon = argon2 as jest.Mocked<typeof argon2>;

const CONFIG: Record<string, string> = {
  JWT_REFRESH_SECRET: 'refresh-secret',
  JWT_REFRESH_TOKEN_TTL: '7',
  COOKIE_DOMAIN: 'localhost',
  JWT_REFRESH_EXPIRES_IN: '7d',
  NODE_ENV: 'development',
};

function buildRes(): Response {
  return {
    cookie: jest.fn(),
    clearCookie: jest.fn(),
  } as unknown as Response;
}

describe('AuthService', () => {
  let service: AuthService;
  let prisma: {
    user: {
      findUnique: jest.Mock;
      create: jest.Mock;
      update: jest.Mock;
      updateMany: jest.Mock;
    };
  };
  let jwt: { sign: jest.Mock; verifyAsync: jest.Mock };

  beforeEach(async () => {
    prisma = {
      user: {
        findUnique: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
        updateMany: jest.fn(),
      },
    };
    jwt = {
      sign: jest.fn().mockReturnValue('signed-token'),
      verifyAsync: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: PrismaService, useValue: prisma },
        { provide: JwtService, useValue: jwt },
        {
          provide: ConfigService,
          useValue: { getOrThrow: (key: string) => CONFIG[key] },
        },
      ],
    }).compile();

    service = module.get(AuthService);

    mockedArgon.hash.mockResolvedValue('hashed-value');
    mockedArgon.verify.mockResolvedValue(true);
  });

  afterEach(() => jest.clearAllMocks());

  describe('register', () => {
    it('creates a user and returns an access token', async () => {
      prisma.user.findUnique.mockResolvedValue(null);
      prisma.user.create.mockResolvedValue({
        id: 'u1',
        role: 'USER',
        tokenVersion: 0,
      });
      prisma.user.update.mockResolvedValue({});
      const res = buildRes();

      const result = await service.register(res, {
        name: 'John',
        email: 'john@test.com',
        password: 'secret',
      } as any);

      expect(result).toEqual({ accessToken: 'signed-token' });
      expect(mockedArgon.hash).toHaveBeenCalledWith('secret');
      expect(res.cookie).toHaveBeenCalledWith(
        'refreshToken',
        expect.any(String),
        expect.objectContaining({ httpOnly: true }),
      );
    });

    it('throws ConflictException when email already exists', async () => {
      prisma.user.findUnique.mockResolvedValue({ id: 'existing' });

      await expect(
        service.register(buildRes(), {
          name: 'John',
          email: 'john@test.com',
          password: 'secret',
        } as any),
      ).rejects.toBeInstanceOf(ConflictException);
      expect(prisma.user.create).not.toHaveBeenCalled();
    });
  });

  describe('login', () => {
    it('returns an access token for valid credentials', async () => {
      prisma.user.findUnique.mockResolvedValue({
        id: 'u1',
        password: 'hashed',
        role: 'USER',
        tokenVersion: 0,
      });
      prisma.user.update.mockResolvedValue({});

      const result = await service.login(buildRes(), {
        email: 'john@test.com',
        password: 'secret',
      } as any);

      expect(result).toEqual({ accessToken: 'signed-token' });
    });

    it('throws when the user is not found', async () => {
      prisma.user.findUnique.mockResolvedValue(null);

      await expect(
        service.login(buildRes(), {
          email: 'x@test.com',
          password: 'secret',
        } as any),
      ).rejects.toBeInstanceOf(UnauthorizedException);
    });

    it('throws when the password is invalid', async () => {
      prisma.user.findUnique.mockResolvedValue({
        id: 'u1',
        password: 'hashed',
        role: 'USER',
        tokenVersion: 0,
      });
      mockedArgon.verify.mockResolvedValue(false);

      await expect(
        service.login(buildRes(), {
          email: 'john@test.com',
          password: 'wrong',
        } as any),
      ).rejects.toBeInstanceOf(UnauthorizedException);
    });
  });

  describe('logout', () => {
    it('increments token version and clears the cookie', async () => {
      prisma.user.update.mockResolvedValue({});
      const res = buildRes();

      const result = await service.logout(res, 'u1');

      expect(result).toEqual({ success: true });
      expect(prisma.user.update).toHaveBeenCalledWith({
        where: { id: 'u1' },
        data: { refreshToken: null, tokenVersion: { increment: 1 } },
      });
      expect(res.clearCookie).toHaveBeenCalledWith(
        'refreshToken',
        expect.any(Object),
      );
    });
  });

  describe('refresh', () => {
    function buildReq(token?: string): Request {
      return { cookies: { refreshToken: token } } as unknown as Request;
    }

    it('throws when refresh token cookie is missing', async () => {
      await expect(
        service.refresh(buildReq(undefined), buildRes()),
      ).rejects.toBeInstanceOf(UnauthorizedException);
    });

    it('throws and clears cookie when the token cannot be verified', async () => {
      jwt.verifyAsync.mockRejectedValue(new Error('expired'));
      const res = buildRes();

      await expect(service.refresh(buildReq('t'), res)).rejects.toBeInstanceOf(
        UnauthorizedException,
      );
      expect(res.clearCookie).toHaveBeenCalled();
    });

    it('throws Token revoked when tokenVersion mismatches', async () => {
      jwt.verifyAsync.mockResolvedValue({ sub: 'u1', tokenVersion: 0 });
      prisma.user.findUnique.mockResolvedValue({
        id: 'u1',
        role: 'USER',
        refreshToken: 'stored-hash',
        tokenVersion: 5,
      });

      await expect(service.refresh(buildReq('t'), buildRes())).rejects.toThrow(
        'Token revoked',
      );
    });

    it('rotates tokens and returns a new access token on success', async () => {
      jwt.verifyAsync.mockResolvedValue({ sub: 'u1', tokenVersion: 0 });
      prisma.user.findUnique.mockResolvedValue({
        id: 'u1',
        role: 'USER',
        refreshToken: 'stored-hash',
        tokenVersion: 0,
      });
      prisma.user.updateMany.mockResolvedValue({ count: 1 });
      const res = buildRes();

      const result = await service.refresh(buildReq('t'), res);

      expect(result).toEqual({ accessToken: 'signed-token' });
      expect(res.cookie).toHaveBeenCalled();
    });

    it('throws Token already used when the stored token was rotated concurrently', async () => {
      jwt.verifyAsync.mockResolvedValue({ sub: 'u1', tokenVersion: 0 });
      prisma.user.findUnique.mockResolvedValue({
        id: 'u1',
        role: 'USER',
        refreshToken: 'stored-hash',
        tokenVersion: 0,
      });
      prisma.user.updateMany.mockResolvedValue({ count: 0 });

      await expect(service.refresh(buildReq('t'), buildRes())).rejects.toThrow(
        'Token already used',
      );
    });
  });

  describe('getMe', () => {
    it('returns the user profile', async () => {
      const profile = {
        id: 'u1',
        email: 'john@test.com',
        name: 'John',
        role: 'USER',
        createdAt: new Date(),
      };
      prisma.user.findUnique.mockResolvedValue(profile);

      await expect(service.getMe('u1')).resolves.toEqual(profile);
    });

    it('throws NotFoundException when the user does not exist', async () => {
      prisma.user.findUnique.mockResolvedValue(null);

      await expect(service.getMe('missing')).rejects.toBeInstanceOf(
        NotFoundException,
      );
    });
  });
});
