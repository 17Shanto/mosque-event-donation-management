import { Module } from '@nestjs/common';
import { MosquesController } from './mosques.controller.js';
import { MosquesService } from './mosques.service.js';
import { PrismaService } from '../prisma/prisma.service.js';

@Module({
  controllers: [MosquesController],
  providers: [MosquesService, PrismaService],
})
export class MosquesModule {}
