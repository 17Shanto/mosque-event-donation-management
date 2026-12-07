import { Module } from '@nestjs/common';
import { DonationController } from './donation.controller.js';
import { DonationService } from './donation.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { EventsService } from '../events/events.service.js';

@Module({
  controllers: [DonationController],
  providers: [DonationService, PrismaService, EventsService],
})
export class DonationModule {}
