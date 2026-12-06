import { Body, Controller, Get, Param, Put, UseGuards } from '@nestjs/common';
import { MosquesService } from './mosques.service.js';
import { ResponseMessage } from '../common/decorators/response-message.decorators.js';
import { UpdateMosqueDto } from './dto/update-mosque.dto.js';
import { AuthGuard } from '@nestjs/passport';
import { RoleGuard } from '../common/guards/roles.guards.js';
import { Role } from '../generated/prisma/enums.js';
import { Roles } from '../common/decorators/roles.decorator.js';

@Controller('mosques')
export class MosquesController {
  constructor(private readonly mosquesService: MosquesService) {}

  @Get()
  @UseGuards(AuthGuard('jwt'), RoleGuard)
  @Roles(Role.SUPER_ADMIN, Role.MOSQUE_ADMIN, Role.GENERAL_USER)
  @ResponseMessage('Mosque list retrieved successfully')
  async getMosqueList() {
    return await this.mosquesService.getMosqueList();
  }

  @Get(':id')
  @UseGuards(AuthGuard('jwt'), RoleGuard)
  @Roles(Role.SUPER_ADMIN, Role.MOSQUE_ADMIN, Role.GENERAL_USER)
  @ResponseMessage('Mosque retrieved by id successfully')
  async getMosqueById(@Param('id') id: string) {
    return await this.mosquesService.getMosqueById(id);
  }

  @Put(':id')
  @UseGuards(AuthGuard('jwt'), RoleGuard)
  @Roles(Role.SUPER_ADMIN, Role.MOSQUE_ADMIN)
  @ResponseMessage('Mosque updated successfully.')
  async updateMosque(@Param('id') id: string, @Body() dto: UpdateMosqueDto) {
    return await this.mosquesService.updateMosque(id, dto);
  }
}
