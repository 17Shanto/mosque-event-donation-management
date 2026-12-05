import { Module } from '@nestjs/common';
import { PassportModule } from '@nestjs/passport';
import { JwtService } from '@nestjs/jwt';
import { PasswordHasher } from '@nestjs/authentication';
import { AuthService } from './auth.service.js';
import { AuthController } from './auth.controller.js';
 // adjust path if needed
import { PrismaService } from '../prisma/prisma.service.js';
import { UsersService } from '../users/users.service.js';
import { JwtStrategy } from '../common/strategis/jwt.strategis.js';

@Module({
  imports: [PassportModule],
  providers: [
    AuthService,
    JwtStrategy,
    PrismaService,
    PasswordHasher,
    UsersService,
    JwtService,
  ],
  controllers: [AuthController],
})
export class AuthModule {}