import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateEventDto } from './dto/create-event.dto.js';

@Injectable()
export class EventsService {
  constructor(private readonly prisma: PrismaService) {}
  async createEvent(dto: CreateEventDto) {
    return await this.prisma.event.create({
      data: dto,
    });
  }
}
