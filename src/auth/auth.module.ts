import { Module } from '@nestjs/common';
import { AuthService } from './auth.service.js';
import { AuthController } from './auth.controller.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { PasswordHasher } from '@nestjs/authentication';
import { UsersService } from '../users/users.service.js';
import { JwtService } from '@nestjs/jwt';

@Module({
  providers: [
    AuthService,
    PrismaService,
    PasswordHasher,
    UsersService,
    JwtService,
  ],
  controllers: [AuthController],
})
export class AuthModule {}
