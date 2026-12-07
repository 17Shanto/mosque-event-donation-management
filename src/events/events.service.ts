import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateEventDto } from './dto/create-event.dto.js';
import { UsersService } from '../users/users.service.js';
import { UpdateEventDto } from './dto/update-event.dto.js';
import { Role } from '../generated/prisma/enums.js';

@Injectable()
export class EventsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly usersService: UsersService,
  ) {}
  async createEvent(dto: CreateEventDto, userId: string) {
    const user = await this.usersService.retrieveUserById(userId);
    const mosqueId = user?.adminMosque?.id;
    if (!mosqueId) {
      throw new NotFoundException('you are not under any mosque');
    }
    return await this.prisma.event.create({
      data: {
        ...dto,
        mosqueId: mosqueId,
      },
    });
  }

  async getAdminEvents(userId: string) {
    const user = await this.usersService.retrieveUserById(userId);
    const mosqueId = user?.adminMosque?.id;
    if (!mosqueId) {
      throw new NotFoundException('you are not under any mosque');
    }
    return this.prisma.event.findMany({
      where: {
        mosqueId: mosqueId,
      },
    });
  }

  async getAssignedGeneralUserEvents(userId: string) {
    const assignedEvents = await this.prisma.event.findMany({
      where: {
        assignments: {
          some: {
            userId: userId,
            user: {
              role: 'GENERAL_USER',
            },
          },
        },
      },
      include: {
        mosque: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: {
        eventDate: 'asc',
      },
    });
    return assignedEvents;
  }

  async getEvents(userId: string) {
    const user = await this.usersService.retrieveUserById(userId);
    if (user?.role === Role.MOSQUE_ADMIN) {
      return await this.getAdminEvents(userId);
    } else {
      return await this.getAssignedGeneralUserEvents(userId);
    }
  }

  async getEventById(eventId: string) {
    return await this.prisma.event.findFirst({
      where: {
        id: eventId,
      },
    });
  }

  async assignUsersToAdmin(eventId: string, userId: string) {
    return await this.prisma.eventAssignment.create({
      data: {
        eventId,
        userId,
      },
    });
  }

  async getCurrentlyAssignedUsers(eventId: string) {
    const users = await this.prisma.user.findMany({
      where: {
        assignedEvents: {
          some: {
            eventId: eventId,
          },
        },
      },
      select: {
        id: true,
        fullName: true,
        phoneNumber: true,
        role: true,
        approvalStatus: true,
      },
    });
    return users;
  }

  async updateEventInfo(eventId: string, dto: UpdateEventDto) {
    const isEventExist = await this.getEventById(eventId);
    if (!isEventExist) {
      throw new NotFoundException('Event is not found');
    }
    return this.prisma.event.update({
      where: {
        id: eventId,
      },
      data: dto,
    });
  }

  async changeEventActiveStatus(eventId: string, isActive: boolean) {
    const event = await this.getEventById(eventId);
    if (!event) {
      throw new NotFoundException(`Event is not found with this id:${eventId}`);
    }
    return await this.prisma.event.update({
      where: { id: eventId },
      data: {
        isActive,
      },
    });
  }

  async removeUserFromEvent(eventId: string, userId: string) {
    return await this.prisma.eventAssignment.delete({
      where: {
        eventId_userId: {
          eventId: eventId,
          userId: userId,
        },
      },
    });
  }

  async removeEvent(eventId: string) {
    const event = await this.getEventById(eventId);
    if (!event) {
      throw new NotFoundException(`Event is not found with this id:${eventId}`);
    }
    return this.prisma.event.delete({
      where: {
        id: eventId,
      },
    });
  }
}
