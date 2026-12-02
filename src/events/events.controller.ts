import { Controller, Delete, Get, Param, Post, Put } from '@nestjs/common';
import { EventsService } from './events.service.js';

@Controller('events')
export class EventsController {
  constructor(private readonly eventsService: EventsService) {}

  @Get()
  async events() {}

  @Get('/:eventId/assigned-user')
  async currentlyAssignedUsers() {}

  @Get('/:userId')
  async getAllEventsByUserId(@Param('userId') userId: string) {}

  @Post('/creat')
  async create() {}

  @Post('/:eventId/assign-users/:userId')
  async assignUsersToEvent(
    @Param('eventId') eventId: string,
    @Param('userId') userId: string,
  ) {}

  @Put(':eventId')
  async updateEventInfo(@Param('eventId') eventId: string){

  }

  @Put('/close-event/:eventId')
  async cloaseEvent(@Param('eventId') eventId: string){

  }

  @Delete('/:eventId/assign-users/:userId')
  async removeUserFromEvent(
    @Param('eventId') eventId: string,
    @Param('userId') userId: string,
  ) {}

  @Delete('/:eventId')
  async removeEvent(@Param('eventId') eventId: string) {}
}
