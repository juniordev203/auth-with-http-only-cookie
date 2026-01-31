import {
  Injectable,
  UnauthorizedException,
  ConflictException,
  Inject,
  Logger,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import Redis from 'ioredis';
import { UserRepository } from '../../../user/infrastructure/user.repository';
import { User } from '../../../user/domain/user.entity';
import { RegisterDto } from '../../domain/dto/register.dto';
import { LoginDto } from '../../domain/dto/login.dto';
import { UserResponseDto } from '../../domain/dto/user-response.dto';
import type { JwtPayload } from '../../infrastructure/jwt-payload.interface.js';
import { ExpiryParser } from '../../infrastructure/utils/expiry-parser.util';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly userRepository: UserRepository,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    @Inject('REDIS_CLIENT') private readonly redis: Redis,
  ) {}

  async register(registerDto: RegisterDto): Promise<UserResponseDto> {
    const { email, password, name } = registerDto;

    // Check if user already exists
    const existingUser = await this.userRepository.findByEmail(email);
    if (existingUser) {
      throw new ConflictException('User with this email already exists');
    }

    // Hash password
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    // Create user
    const user = await this.userRepository.create({
      email,
      password: hashedPassword,
      name: name || undefined,
    });

    return this.mapToUserResponse(user);
  }

  async login(loginDto: LoginDto): Promise<{
    user: UserResponseDto;
    tokens: { accessToken: string; refreshToken: string };
  }> {
    const { email, password } = loginDto;

    // Find user
    const user = await this.userRepository.findByEmail(email);
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // Generate tokens
    const tokens = await this.generateTokens(user);

    // Store refresh token in Redis
    const refreshTokenKey = `refresh_token:${user.id}`;
    const refreshTokenExpiry = this.configService.get<string>(
      'JWT_REFRESH_EXPIRES_IN',
      '7d',
    );
    const expirySeconds = ExpiryParser.toSeconds(refreshTokenExpiry);
    await this.redis.setex(refreshTokenKey, expirySeconds, tokens.refreshToken);

    return {
      user: this.mapToUserResponse(user),
      tokens,
    };
  }

  async refreshToken(refreshToken: string): Promise<{
    user: UserResponseDto;
    tokens: { accessToken: string; refreshToken: string };
  }> {
    try {
      // Verify refresh token
      const payload = await this.jwtService.verifyAsync<JwtPayload>(
        refreshToken,
        {
          secret: this.configService.get<string>('JWT_REFRESH_SECRET'),
        },
      );

      // Check if token exists in Redis (token rotation: invalidate old token)
      const refreshTokenKey = `refresh_token:${payload.sub}`;
      const storedToken = await this.redis.get(refreshTokenKey);
      if (!storedToken || storedToken !== refreshToken) {
        this.logger.warn(`Invalid refresh token attempt for user ${payload.sub}`);
        throw new UnauthorizedException('Invalid refresh token');
      }

      // Get user
      const user = await this.userRepository.findById(Number(payload.sub));
      if (!user) {
        throw new UnauthorizedException('User not found');
      }

      // Generate new tokens
      const tokens = await this.generateTokens(user);

      // Token rotation: delete old token and store new one
      await this.redis.del(refreshTokenKey);
      const refreshTokenExpiry = this.configService.get<string>(
        'JWT_REFRESH_EXPIRES_IN',
        '7d',
      );
      const expirySeconds = ExpiryParser.toSeconds(refreshTokenExpiry);
      await this.redis.setex(refreshTokenKey, expirySeconds, tokens.refreshToken);

      return {
        user: this.mapToUserResponse(user),
        tokens,
      };
    } catch (error) {
      if (error instanceof UnauthorizedException) {
        throw error;
      }
      this.logger.error(`Refresh token error: ${error.message}`, error.stack);
      throw new UnauthorizedException('Invalid refresh token');
    }
  }

  async generateTokensForUser(user: User): Promise<{
    accessToken: string;
    refreshToken: string;
  }> {
    return this.generateTokens(user);
  }

  async logout(userId: number): Promise<{ message: string }> {
    // Remove refresh token from Redis
    const refreshTokenKey = `refresh_token:${userId}`;
    await this.redis.del(refreshTokenKey);

    return { message: 'Logged out successfully' };
  }

  async validateUser(userId: number): Promise<User | null> {
    return this.userRepository.findById(userId);
  }

  async getCurrentUser(userId: number): Promise<UserResponseDto> {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new UnauthorizedException('User not found');
    }
    return this.mapToUserResponse(user);
  }

  private async generateTokens(user: User): Promise<{
    accessToken: string;
    refreshToken: string;
  }> {
    const payload = {
      sub: user.id,
      email: user.email,
    };

    const accessTokenExpiry = this.configService.get<string>(
      'JWT_ACCESS_EXPIRES_IN',
      '15m',
    );
    const refreshTokenExpiry = this.configService.get<string>(
      'JWT_REFRESH_EXPIRES_IN',
      '7d',
    );

    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(payload, {
        secret: this.configService.get<string>('JWT_ACCESS_SECRET')!,
        expiresIn: accessTokenExpiry,
      } as any),
      this.jwtService.signAsync(payload, {
        secret: this.configService.get<string>('JWT_REFRESH_SECRET')!,
        expiresIn: refreshTokenExpiry,
      } as any),
    ]);

    return { accessToken, refreshToken };
  }

  private mapToUserResponse(user: User): UserResponseDto {
    return {
      id: user.id,
      email: user.email,
      name: user.name || undefined,
      createdAt: user.createdAt,
    };
  }
}
