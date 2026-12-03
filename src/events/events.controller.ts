import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
} from '@nestjs/common';
import { EventsService } from './events.service.js';
import { CreateEventDto } from './dto/create-event.dto.js';
import { ResponseMessage } from '../common/decorators/response-message.decorators.js';

@Controller('events')
export class EventsController {
  constructor(private readonly eventsService: EventsService) {}

  @Get()
  async events() {}

  @Get('/:eventId/assigned-user')
  async currentlyAssignedUsers() {}

  @Get('/:mosqueId')
  async getAllEventsByUserId(@Param('mosqueId') mosqueId: string) {}

  @Post('/creat')
  @ResponseMessage('Event created successfully')
  async createEvent(@Body() dto: CreateEventDto) {}

  @Post('/:eventId/assign-users/:userId')
  async assignUsersToEvent(
    @Param('eventId') eventId: string,
    @Param('userId') userId: string,
  ) {}

  @Put(':eventId')
  async updateEventInfo(@Param('eventId') eventId: string) {}

  @Put('/close-event/:eventId')
  async cloaseEvent(@Param('eventId') eventId: string) {}

  @Delete('/:eventId/assign-users/:userId')
  async removeUserFromEvent(
    @Param('eventId') eventId: string,
    @Param('userId') userId: string,
  ) {}

  @Delete('/:eventId')
  async removeEvent(@Param('eventId') eventId: string) {}
}
