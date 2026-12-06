import {
  Controller,
  Get,
  Param,
  ParseEnumPipe,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApprovalStatus, Role } from '../generated/prisma/enums.js';
import { ResponseMessage } from '../common/decorators/response-message.decorators.js';
import { UsersService } from './users.service.js';
import { AuthGuard } from '@nestjs/passport';
import { RoleGuard } from '../common/guards/roles.guards.js';
import { Roles } from '../common/decorators/roles.decorator.js';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('/mosque-admins')
  @UseGuards(AuthGuard('jwt'), RoleGuard)
  @Roles(Role.SUPER_ADMIN)
  @ResponseMessage(
    'Base on query mosque admins has been retrieved successfully.',
  )
  async getMosqueAdmins(
    @Query('status', new ParseEnumPipe(ApprovalStatus, { optional: true }))
    status?: ApprovalStatus,
  ) {
    const role = Role.MOSQUE_ADMIN;
    return await this.usersService.retrieveUsers(status, role);
  }

  @Get('/general-users')
  @UseGuards(AuthGuard('jwt'), RoleGuard)
  @Roles(Role.SUPER_ADMIN, Role.MOSQUE_ADMIN)
  @ResponseMessage(
    'Base on query general users has been retrieved successfully.',
  )
  async getGeneralUsers(
    @Query('status', new ParseEnumPipe(ApprovalStatus, { optional: true }))
    status?: ApprovalStatus,
  ) {
    const role = Role.GENERAL_USER;
    return await this.usersService.retrieveUsers(status, role);
  }

  @Get(':id')
  @UseGuards(AuthGuard('jwt'), RoleGuard)
  @Roles(Role.SUPER_ADMIN, Role.MOSQUE_ADMIN, Role.GENERAL_USER)
  @ResponseMessage('User has been retrieved successfully')
  async retrieveUserById(@Param('id') id: string) {
    return await this.usersService.retrieveUserById(id);
  }

  @Get('/mosque/:mosqueId')
  @UseGuards(AuthGuard('jwt'), RoleGuard)
  @Roles(Role.SUPER_ADMIN, Role.MOSQUE_ADMIN)
  @ResponseMessage('User list of this mosque retrieved successfully')
  async retrieveUserListByMosqueId(@Param('mosqueId') mosqueId: string) {
    return await this.usersService.retrieveUserListByMosqueId(mosqueId);
  }
}
