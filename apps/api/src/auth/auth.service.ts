import {
    ConflictException,
    Injectable,
    UnauthorizedException,
    NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { RegisterRequestDto } from './dto/register.dto';
import { hash, verify } from 'argon2';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { JwtPayload } from './interfaces/jwt.interfaces';
import { LoginRequest } from './dto/login.dto';
import { Request, Response } from 'express';
import { isDev } from '../utils/is-dev.util';

@Injectable()
export class AuthService {
    private readonly JWT_REFRESH_SECRET: string;
    private readonly JWT_REFRESH_TOKEN_TTL: number;
    private readonly COOKIE_DOMAIN: string;

    constructor(
        private readonly prismaService: PrismaService,
        private readonly configService: ConfigService,
        private readonly jwtService: JwtService,
    ) {
        this.JWT_REFRESH_SECRET = configService.getOrThrow('JWT_REFRESH_SECRET');
        this.JWT_REFRESH_TOKEN_TTL = configService.getOrThrow(
            'JWT_REFRESH_TOKEN_TTL',
        );
        this.COOKIE_DOMAIN = configService.getOrThrow('COOKIE_DOMAIN');
    }

    async register(res: Response, dto: RegisterRequestDto) {
        const { name, email, password } = dto;

        const existUser = await this.prismaService.user.findUnique({
            where: {
                email,
            },
        });

        if (existUser) {
            throw new ConflictException('User already exists');
        }

        const user = await this.prismaService.user.create({
            data: {
                name,
                email,
                password: await hash(password),
            },
        });

        return this.auth(res, user.id);
    }

    async login(res: Response, dto: LoginRequest) {
        const { email, password } = dto;

        const user = await this.prismaService.user.findUnique({
            where: {
                email,
            },
            select: {
                id: true,
                password: true,
            },
        });

        if (!user) {
            throw new UnauthorizedException('Invalid credentials');
        }

        const isValidPassword = await verify(user.password, password);

        if (!isValidPassword) {
            throw new UnauthorizedException('Invalid credentials');
        }

        return this.auth(res, user.id);
    }

    async logout(res: Response, userId: string) {
        await this.prismaService.user.update({
            where: { id: userId },
            data: { refreshToken: null,
                tokenVersion: { increment: 1 }},
        });

        res.clearCookie('refreshToken', {
            httpOnly: true,
            secure: !isDev(this.configService),
            sameSite: isDev(this.configService) ? 'lax' : 'none',
            domain: isDev(this.configService) ? undefined : this.COOKIE_DOMAIN,
        });

        return { success: true };
    }

    async refresh(req: Request, res: Response) {
        const refreshToken = req.cookies['refreshToken'] as string;

        if (!refreshToken) {
            throw new UnauthorizedException('Refresh token missing');
        }

        let payload: JwtPayload;

        try {
            payload = await this.jwtService.verifyAsync(refreshToken, {
                secret: this.JWT_REFRESH_SECRET,
            });
        } catch {
            res.clearCookie('refreshToken');
            throw new UnauthorizedException('Refresh token expired');
        }

        const user = await this.prismaService.user.findUnique({
            where: { id: payload.sub },
            select: { id: true, refreshToken: true, tokenVersion: true  },
        });

        if (!user || !user.refreshToken) {
            throw new UnauthorizedException();
        }

        if (payload.tokenVersion !== user.tokenVersion) {
            throw new UnauthorizedException('Token revoked');
        }

        const isValid = await verify(user.refreshToken, refreshToken);
        if (!isValid) {
            throw new UnauthorizedException();
        }

        return this.auth(res, user.id);
    }

    async validate(id: string) {
        const user = await this.prismaService.user.findUnique({
            where: {
                id,
            },
        });

        if (!user) {
            throw new NotFoundException('User not found');
        }

        return {
            id: user.id,
            email: user.email,
        };
    }

    private async auth(res: Response, id: string) {
        const { accessToken, refreshToken } = await this.generateTokens(id);

        this.setCookies(
            res,
            refreshToken,
            new Date(Date.now() + 1000 * 60 * 60 * 24 * this.JWT_REFRESH_TOKEN_TTL),
        );

        return { accessToken };
    }

    private async generateTokens(id: string) {
        const user = await this.prismaService.user.findUnique({
            where: { id },
            select: {
                role: true,
                tokenVersion: true },
        });

        if (!user) {
            throw new UnauthorizedException();
        }

        const payload: JwtPayload = {
            sub: id,
            role: user.role,
            tokenVersion: user.tokenVersion,
        };

        const accessToken = this.jwtService.sign(payload);

        const refreshToken = this.jwtService.sign(payload, {
            secret: this.JWT_REFRESH_SECRET,
            expiresIn: this.configService.getOrThrow('JWT_REFRESH_EXPIRES_IN'),
        });

        await this.prismaService.user.update({
            where: { id },
            data: {
                refreshToken: await hash(refreshToken),
            },
        });

        return { accessToken, refreshToken };
    }

    private setCookies(res: Response, value: string, expires: Date) {
        res.cookie('refreshToken', value, {
            httpOnly: true,
            domain: isDev(this.configService) ? undefined : this.COOKIE_DOMAIN,
            expires: expires,
            secure: !isDev(this.configService),
            sameSite: isDev(this.configService) ? 'lax' : 'none',
        });
    }

    async getMe(userId: string) {
        const user = await this.prismaService.user.findUnique({
            where: { id: userId },
            select: {
                id: true,
                email: true,
                name: true,
                role: true,
                createdAt: true,
            },
        });

        if (!user) {
            throw new NotFoundException('User not found');
        }

        return user;
    }

}
