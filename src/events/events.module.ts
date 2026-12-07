import { Module } from '@nestjs/common';
import { EventsController } from './events.controller.js';
import { EventsService } from './events.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { UsersService } from '../users/users.service.js';

@Module({
  controllers: [EventsController],
  providers: [EventsService, PrismaService, UsersService],
})
export class EventsModule {}
