import { Controller, Get, Param, ParseEnumPipe, Query } from '@nestjs/common';
import { ApprovalStatus, Role } from '../generated/prisma/enums.js';
import { ResponseMessage } from '../common/decorators/response-message.decorators.js';
import { UsersService } from './users.service.js';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('/mosque-admins')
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
  @ResponseMessage('User has been retrieved successfully')
  async getMosqueAdminById(@Param('id') id: string) {
    return await this.usersService.retrieveUserById(id);
  }

  @Get('/mosque/:id')
  @ResponseMessage('User list of this mosque retrieved successfully')
  async retrieveUserListByMosqueId(@Param('id') id: string) {
    return await this.usersService.retrieveUserListByMosqueId(id);
  }
}
