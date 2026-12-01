import { Body, Controller, Get, Param, Put } from '@nestjs/common';
import { MosquesService } from './mosques.service.js';
import { ResponseMessage } from '../common/decorators/response-message.decorators.js';
import { UpdateMosqueDto } from './dto/update-mosque.dto.js';

@Controller('mosques')
export class MosquesController {
  constructor(private readonly mosquesService: MosquesService) {}

  @Get()
  @ResponseMessage('Mosque list retrieved successfully')
  async getMosqueList() {
    return await this.mosquesService.getMosqueList();
  }

  @Get(':id')
  @ResponseMessage('Mosque retrieved by id successfully')
  async getMosqueById(@Param('id') id: string) {
    return await this.mosquesService.getMosqueById(id);
  }

  @Put(':id')
  @ResponseMessage('Mosque updated successfully.')
  async updateMosque(@Param('id') id: string, @Body() dto: UpdateMosqueDto) {
    return await this.mosquesService.updateMosque(id, dto);
  }
}
