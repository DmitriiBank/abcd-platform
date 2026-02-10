import {
    Body,
    Controller,
    Get,
    HttpCode,
    HttpStatus,
    Post,
    Req,
    Res,
} from '@nestjs/common';
import {AuthService} from './auth.service';
import {RegisterRequestDto} from './dto/register.dto';
import {LoginRequest} from './dto/login.dto';
import {
    ApiBadRequestResponse,
    ApiConflictResponse,
    ApiNotFoundResponse,
    ApiOkResponse,
    ApiOperation,
    ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import type {Request, Response} from 'express';
import {AuthResponse} from './dto/auth.dto';
import {Authorization} from '../common/decorators/authorization.decorator';
import {CurrentUser} from '../common/decorators/authorized.decorator';

import {UserResponseDto} from './dto/user-response.dto';
import {Role} from "@prisma/client";

@Controller('auth')
export class AuthController {
    constructor(private readonly authService: AuthService) {
    }

    @ApiOperation({
        summary: 'User registration',
        description: 'Create new user',
    })
    @ApiOkResponse({
        type: AuthResponse,
    })
    @ApiBadRequestResponse({
        description: 'Invalid credentials',
    })
    @ApiConflictResponse({
        description: 'User already exist',
    })
    @Post('register')
    @HttpCode(HttpStatus.CREATED)
    async register(
        @Res({
            passthrough: true,
        })
        res: Response,
        @Body() dto: RegisterRequestDto,
    ) {
        return await this.authService.register(res, dto);
    }

    @ApiOperation({
        summary: 'User login',
        description: 'Login and return access token',
    })
    @ApiOkResponse({
        type: AuthResponse,
    })
    @ApiUnauthorizedResponse({
        description: 'Invalid credentials',
    })
    @ApiNotFoundResponse({
        description: 'User not found',
    })
    @Post('login')
    @HttpCode(HttpStatus.OK)
    async login(
        @Res({
            passthrough: true,
        })
        res: Response,
        @Body() dto: LoginRequest,
    ) {
        return await this.authService.login(res, dto);
    }

    @ApiOperation({
        summary: 'Refresh token',
        description: 'Generate new token',
    })
    @ApiOkResponse({
        type: AuthResponse,
    })
    @ApiUnauthorizedResponse({
        description: 'Invalid token',
    })
    @Post('refresh')
    @HttpCode(HttpStatus.OK)
    async refresh(
        @Req() req: Request,
        @Res({
            passthrough: true,
        })
        res: Response,
    ) {
        return await this.authService.refresh(req, res);
    }

    @ApiOperation({summary: 'User logout'})
    @Authorization(Role.USER, Role.ADMIN)
    @Post('logout')
    @HttpCode(HttpStatus.OK)
    async logout(
        @CurrentUser('id') id: string,
        @Res({passthrough: true}) res: Response,
    ) {
        return this.authService.logout(res, id);
    }

    @Authorization(Role.USER, Role.ADMIN)
    @Get('me')
    @HttpCode(HttpStatus.OK)
    async me(
        @CurrentUser('id') userId: string,
    ): Promise<UserResponseDto> {
        const user = await this.authService.getMe(userId);

        return {
            id: user.id,
            email: user.email,
            name: user.name,
        };
    }

}
