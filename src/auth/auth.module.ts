import { Module } from '@nestjs/common';
import { AuthService } from './auth.service.js';
import { AuthController } from './auth.controller.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { PasswordHasher } from '@nestjs/authentication';

@Module({
  providers: [AuthService, PrismaService, PasswordHasher],
  controllers: [AuthController],
})
export class AuthModule {}
