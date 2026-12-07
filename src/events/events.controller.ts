import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Req,
  UseGuards,
} from '@nestjs/common';
import { EventsService } from './events.service.js';
import { CreateEventDto } from './dto/create-event.dto.js';
import { ResponseMessage } from '../common/decorators/response-message.decorators.js';
import { Roles } from '../common/decorators/roles.decorator.js';
import { Role } from '../generated/prisma/enums.js';
import { AuthGuard } from '@nestjs/passport';
import { RoleGuard } from '../common/guards/roles.guards.js';
import { UpdateEventDto } from './dto/update-event.dto.js';

@Controller('mosque/events')
export class EventsController {
  constructor(private readonly eventsService: EventsService) {}

  @Post('/create')
  @UseGuards(AuthGuard('jwt'), RoleGuard)
  @Roles(Role.MOSQUE_ADMIN)
  @ResponseMessage('Event created successfully')
  async createEvent(@Req() req: any, @Body() dto: CreateEventDto) {
    const userId = req.user.id;
    return await this.eventsService.createEvent(dto, userId);
  }

  @Get()
  @UseGuards(AuthGuard('jwt'), RoleGuard)
  @Roles(Role.MOSQUE_ADMIN, Role.GENERAL_USER)
  @ResponseMessage('events retrieved successfully')
  async events(@Req() req: any) {
    const userId = req.user.id;
    return await this.eventsService.getEvents(userId);
  }

  @UseGuards(AuthGuard('jwt'), RoleGuard)
  @Roles(Role.MOSQUE_ADMIN)
  @ResponseMessage('cureently assigned user retrieved sucessfully.')
  @Get('/:eventId/assigned-users')
  async getCurrentlyAssignedUsers(@Param('eventId') eventId: string) {
    return await this.eventsService.getCurrentlyAssignedUsers(eventId);
  }

  // @Get('/:mosqueId')
  // async getAllEventsByUserId(@Param('mosqueId') mosqueId: string) {}

  @Post('/:eventId/assign-users/:userId')
  @UseGuards(AuthGuard('jwt'), RoleGuard)
  @Roles(Role.MOSQUE_ADMIN)
  @ResponseMessage('User assigned successfully')
  async assignUsersToEvent(
    @Param('eventId') eventId: string,
    @Param('userId') userId: string,
  ) {
    return await this.eventsService.assignUsersToAdmin(eventId, userId);
  }

  @Put(':eventId')
  @UseGuards(AuthGuard('jwt'), RoleGuard)
  @Roles(Role.MOSQUE_ADMIN)
  @ResponseMessage('Event updated successfully')
  async updateEventInfo(
    @Param('eventId') eventId: string,
    @Body() dto: UpdateEventDto,
  ) {
    return await this.eventsService.updateEventInfo(eventId, dto);
  }

  @Put('/close-event/:eventId')
  @UseGuards(AuthGuard('jwt'), RoleGuard)
  @Roles(Role.MOSQUE_ADMIN)
  @ResponseMessage('Event closed successfully')
  async cloaseEvent(@Param('eventId') eventId: string) {
    const isActive = false;
    return await this.eventsService.changeEventActiveStatus(eventId, isActive);
  }

  @Put('/active-event/:eventId')
  @UseGuards(AuthGuard('jwt'), RoleGuard)
  @Roles(Role.MOSQUE_ADMIN)
  @ResponseMessage('Event activate successfully')
  async activeEvent(@Param('eventId') eventId: string) {
    const isActive = true;
    return await this.eventsService.changeEventActiveStatus(eventId, isActive);
  }

  @Delete('/:eventId/assign-users/:userId')
  @UseGuards(AuthGuard('jwt'), RoleGuard)
  @Roles(Role.MOSQUE_ADMIN)
  @ResponseMessage('User removed successfully')
  async removeUserFromEvent(
    @Param('eventId') eventId: string,
    @Param('userId') userId: string,
  ) {
    return await this.eventsService.removeUserFromEvent(eventId, userId);
  }

  @Delete('/:eventId')
  @UseGuards(AuthGuard('jwt'), RoleGuard)
  @Roles(Role.MOSQUE_ADMIN)
  @ResponseMessage('Event deleted successfully')
  async removeEvent(@Param('eventId') eventId: string) {}
}
