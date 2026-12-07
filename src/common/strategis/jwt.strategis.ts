import { ExtractJwt, Strategy } from 'passport-jwt';
import { PassportStrategy } from '@nestjs/passport';
import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { UsersService } from '../../users/users.service.js';
import { ApprovalStatus } from '../../generated/prisma/enums.js';
import { Redis } from 'ioredis';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private readonly configService: ConfigService,
    private readonly usersService: UsersService,
    @Inject('REDIS_CLIENT') private readonly redisClient: Redis,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.getOrThrow<string>('JWT_ACCESS_SECRET'),
    });
  }

  async validate(payload: any) {
    const isSessionActive = await this.redisClient.exists(
      `refresh_token:${payload.sub}:${payload.jti}`,
    );

    if (!isSessionActive) {
      throw new UnauthorizedException('Session expired or logged out');
    }

    const user = await this.usersService.retrieveUserById(payload.sub);

    if (!user || user.approvalStatus !== ApprovalStatus.APPROVED) {
      throw new UnauthorizedException('User is not authorized or inactive');
    }

    return {
      id: user.id,
      phoneNumber: user.phoneNumber,
      role: user.role,
    };
  }
}
