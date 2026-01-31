import {
  Controller,
  Get,
  Post,
  Body,
  Res,
  HttpCode,
  HttpStatus,
  UseGuards,
  Req,
  UnauthorizedException,
} from '@nestjs/common';
import type { Response, Request } from 'express';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBody,
  ApiCookieAuth,
} from '@nestjs/swagger';
import { AuthService } from '../../application/auth/auth.service';
import { RegisterDto } from '../../domain/dto/register.dto';
import { LoginDto } from '../../domain/dto/login.dto';
import { UserResponseDto } from '../../domain/dto/user-response.dto';
import { Public } from '../../infrastructure/public.decorator';
import { JwtAuthGuard } from '../../infrastructure/jwt-auth.guard';
import { CurrentUser } from '../../infrastructure/current-user.decorator';
import type { CurrentUserPayload } from '../../infrastructure/jwt-payload.interface.js';
import { ConfigService } from '@nestjs/config';
import { ExpiryParser } from '../../infrastructure/utils/expiry-parser.util';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly configService: ConfigService,
  ) {}

  @Public()
  @Post('register')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Register a new user' })
  @ApiBody({ type: RegisterDto })
  @ApiResponse({
    status: 201,
    description: 'User successfully registered',
    type: UserResponseDto,
  })
  @ApiResponse({ status: 409, description: 'User already exists' })
  async register(@Body() registerDto: RegisterDto): Promise<UserResponseDto> {
    return this.authService.register(registerDto);
  }

  @Public()
  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Login user' })
  @ApiBody({ type: LoginDto })
  @ApiResponse({
    status: 200,
    description: 'User successfully logged in',
    schema: {
      type: 'object',
      properties: {
        user: {
          type: 'object',
          properties: {
            id: { type: 'number' },
            email: { type: 'string' },
            name: { type: 'string', nullable: true },
            createdAt: { type: 'string', format: 'date-time' },
          },
        },
        // Tokens are also returned in response body for flexibility
        // (e.g., mobile apps, testing). They are also set in HttpOnly cookies.
        accessToken: { type: 'string', description: 'JWT access token' },
        refreshToken: { type: 'string', description: 'JWT refresh token' },
      },
    },
  })
  @ApiResponse({ status: 401, description: 'Invalid credentials' })
  async login(
    @Body() loginDto: LoginDto,
    @Res({ passthrough: true }) response: Response,
  ) {
    const result = await this.authService.login(loginDto);

    // Set HttpOnly cookies (primary method for web apps)
    const isSecure = this.configService.get('COOKIE_SECURE') === 'true';
    const sameSite = this.configService.get('COOKIE_SAME_SITE', 'lax') as
      | 'strict'
      | 'lax'
      | 'none';

    response.cookie('accessToken', result.tokens.accessToken, {
      httpOnly: true,
      secure: isSecure,
      sameSite,
      maxAge: ExpiryParser.toMilliseconds(
        this.configService.get('JWT_ACCESS_EXPIRES_IN', '15m'),
      ),
    });

    response.cookie('refreshToken', result.tokens.refreshToken, {
      httpOnly: true,
      secure: isSecure,
      sameSite,
      maxAge: ExpiryParser.toMilliseconds(
        this.configService.get('JWT_REFRESH_EXPIRES_IN', '7d'),
      ),
    });

    // Return user and tokens in response body
    // Tokens are available for:
    // 1. Mobile apps that can't use HttpOnly cookies
    // 2. Testing and development
    // 3. Alternative authentication methods
    // Note: For web apps, prefer using HttpOnly cookies (more secure)
    return {
      user: result.user,
      accessToken: result.tokens.accessToken,
      refreshToken: result.tokens.refreshToken,
    };
  }

  @Public()
  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Refresh access token' })
  @ApiCookieAuth('refreshToken')
  @ApiResponse({
    status: 200,
    description: 'Token successfully refreshed',
    schema: {
      type: 'object',
      properties: {
        user: {
          type: 'object',
          properties: {
            id: { type: 'number' },
            email: { type: 'string' },
            name: { type: 'string', nullable: true },
            createdAt: { type: 'string', format: 'date-time' },
          },
        },
        accessToken: { type: 'string', description: 'New JWT access token' },
        refreshToken: { type: 'string', description: 'New JWT refresh token' },
      },
    },
  })
  @ApiResponse({ status: 401, description: 'Invalid refresh token' })
  async refresh(
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ) {
    const refreshToken = request.cookies?.refreshToken;
    if (!refreshToken) {
      throw new UnauthorizedException('Refresh token not found');
    }

    const result = await this.authService.refreshToken(refreshToken);

    // Set new HttpOnly cookies
    const isSecure = this.configService.get('COOKIE_SECURE') === 'true';
    const sameSite = this.configService.get('COOKIE_SAME_SITE', 'lax') as
      | 'strict'
      | 'lax'
      | 'none';

    response.cookie('accessToken', result.tokens.accessToken, {
      httpOnly: true,
      secure: isSecure,
      sameSite,
      maxAge: ExpiryParser.toMilliseconds(
        this.configService.get('JWT_ACCESS_EXPIRES_IN', '15m'),
      ),
    });

    response.cookie('refreshToken', result.tokens.refreshToken, {
      httpOnly: true,
      secure: isSecure,
      sameSite,
      maxAge: ExpiryParser.toMilliseconds(
        this.configService.get('JWT_REFRESH_EXPIRES_IN', '7d'),
      ),
    });

    // Return user and tokens in response body
    return {
      user: result.user,
      accessToken: result.tokens.accessToken,
      refreshToken: result.tokens.refreshToken,
    };
  }

  @UseGuards(JwtAuthGuard)
  @Get('me')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Get current user information' })
  @ApiCookieAuth('accessToken')
  @ApiResponse({
    status: 200,
    description: 'Current user information',
    type: UserResponseDto,
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getMe(@CurrentUser() user: CurrentUserPayload): Promise<UserResponseDto> {
    return this.authService.getCurrentUser(user.userId);
  }

  @UseGuards(JwtAuthGuard)
  @Post('logout')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Logout user' })
  @ApiCookieAuth('accessToken')
  @ApiResponse({
    status: 200,
    description: 'User successfully logged out',
    schema: {
      type: 'object',
      properties: {
        message: { type: 'string' },
      },
    },
  })
  async logout(
    @CurrentUser() user: CurrentUserPayload,
    @Res({ passthrough: true }) response: Response,
  ) {
    const result = await this.authService.logout(user.userId);

    // Clear cookies
    response.clearCookie('accessToken');
    response.clearCookie('refreshToken');

    return result;
  }
}
