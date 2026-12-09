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
import { DonationService } from './donation.service.js';
import { EntryDonationDto } from './dto/entry-donation.dto.js';
import { AuthGuard } from '@nestjs/passport';
import { RoleGuard } from '../common/guards/roles.guards.js';
import { Role } from '../generated/prisma/enums.js';
import { Roles } from '../common/decorators/roles.decorator.js';
import { ResponseMessage } from '../common/decorators/response-message.decorators.js';
import { UpdateDonationEntry } from './dto/update-donation-entry.dto.js';

@Controller('donation')
export class DonationController {
  constructor(private readonly donationService: DonationService) {}

  @Post('/entry/:eventId')
  @UseGuards(AuthGuard('jwt'), RoleGuard)
  @Roles(Role.MOSQUE_ADMIN, Role.GENERAL_USER)
  @ResponseMessage('Donation received!')
  async entryDonation(
    @Param('eventId') eventId: string,
    @Body() dto: EntryDonationDto,
    @Req() req: any,
  ) {
    const currentUserId = req.user.id;
    return await this.donationService.entryDonation(
      eventId,
      currentUserId,
      dto,
    );
  }

  @Get('/:eventId/my-entries')
  @UseGuards(AuthGuard('jwt'), RoleGuard)
  @Roles(Role.MOSQUE_ADMIN, Role.GENERAL_USER)
  @ResponseMessage('My entries retrieved successfully!')
  async getMyEntriesForEvent(
    @Param('eventId') eventId: string,
    @Req() req: any,
  ) {
    const currentUserId = req.user.id;
    return await this.donationService.getMyEntriesForEvent(
      eventId,
      currentUserId,
    );
  }

  @Get('/:eventId/entries/by-user')
  @UseGuards(AuthGuard('jwt'), RoleGuard)
  @Roles(Role.MOSQUE_ADMIN)
  @ResponseMessage('Entries by user retrieved successfully!')
  async getEventEntriesByUser(
    @Param('eventId') eventId: string,
    @Req() req: any,
  ) {
    const adminUserId = req.user.id;
    return await this.donationService.getEventEntriesByUser(
      eventId,
      adminUserId,
    );
  }

  @Put(':id')
  @UseGuards(AuthGuard('jwt'), RoleGuard)
  @Roles(Role.MOSQUE_ADMIN, Role.GENERAL_USER)
  @ResponseMessage('Donation entry updated successfully!')
  async updateDonationEntry(
    @Param('id') id: string,
    @Body() dto: UpdateDonationEntry,
    @Req() req: any,
  ) {
    const currentUserId = req.user.id;
    return await this.donationService.updateDonationEntry(
      id,
      currentUserId,
      dto,
    );
  }

  @Delete(':id')
  @UseGuards(AuthGuard('jwt'), RoleGuard)
  @Roles(Role.MOSQUE_ADMIN, Role.GENERAL_USER)
  @ResponseMessage('Donation entry updated successfully!')
  async deleteDonationEntry(@Param('id') id: string, @Req() req: any) {
    const currentUserId = req.user.id;
    return await this.donationService.deleteDonationEntry(id, currentUserId);
  }
}
