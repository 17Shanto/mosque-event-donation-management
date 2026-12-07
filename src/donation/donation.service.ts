import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { EntryDonationDto } from './dto/entry-donation.dto.js';
import { EventsService } from '../events/events.service.js';
import { PaymentStatus } from '../generated/prisma/enums.js';
import { UpdateDonationEntry } from './dto/update-donation-entry.dto.js';

@Injectable()
export class DonationService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly eventsService: EventsService,
  ) {}

  async entryDonation(
    eventId: string,
    currentUserId: string,
    dto: EntryDonationDto,
  ) {
    const event = await this.eventsService.getEventById(eventId);
    if (!event || !event.isActive) {
      throw new NotFoundException(
        `Event is not found with this id: ${eventId}`,
      );
    }
    const paid = dto.paidAmount ?? 0;
    const due = Math.max(0, dto.totalAmount - paid);
    let status: PaymentStatus = PaymentStatus.PAID;
    if (paid >= dto.totalAmount) status = PaymentStatus.PAID;
    else if (paid > 0) status = PaymentStatus.DUE;

    return await this.prisma.donationEntry.create({
      data: {
        name: dto.name,
        address: dto.address,
        totalAmount: dto.totalAmount,
        paidAmount: paid,
        dueAmount: due,
        status,
        eventId,
        enteredById: currentUserId,
      },
    });
  }

  async getMyEntriesForEvent(eventId: string, userId: string) {
    const [entries, summary] = await Promise.all([
      this.prisma.donationEntry.findMany({
        where: {
          eventId,
          enteredById: userId,
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.donationEntry.aggregate({
        where: { eventId, enteredById: userId },
        _sum: {
          totalAmount: true,
          paidAmount: true,
          dueAmount: true,
        },
        _count: { id: true },
      }),
    ]);

    return {
      summary: {
        totalEntries: summary._count.id,
        totalAmount: summary._sum.totalAmount ?? 0,
        paidAmount: summary._sum.paidAmount ?? 0,
        dueAmount: summary._sum.dueAmount ?? 0,
      },
      entries,
    };
  }

  async getEventEntriesByUser(eventId: string, adminUserId: string) {
    const event = await this.prisma.event.findFirst({
      where: {
        id: eventId,
        mosque: { mosqueAdminId: adminUserId },
      },
      select: { id: true, title: true },
    });

    if (!event) {
      throw new ForbiddenException(
        'Only the Mosque Admin can view all event entries',
      );
    }

    const usersWithEntries = await this.prisma.user.findMany({
      where: {
        OR: [
          { assignedEvents: { some: { eventId } } },
          { recordedEntries: { some: { eventId } } },
        ],
      },
      select: {
        id: true,
        fullName: true,
        phoneNumber: true,
        role: true,
        recordedEntries: {
          where: { eventId },
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    return usersWithEntries.map((user) => {
      const totals = user.recordedEntries.reduce(
        (acc, entry) => ({
          totalAmount: acc.totalAmount + Number(entry.totalAmount),
          paidAmount: acc.paidAmount + Number(entry.paidAmount),
          dueAmount: acc.dueAmount + Number(entry.dueAmount),
        }),
        { totalAmount: 0, paidAmount: 0, dueAmount: 0 },
      );

      return {
        collector: {
          id: user.id,
          fullName: user.fullName,
          phoneNumber: user.phoneNumber,
          role: user.role,
        },
        totals: {
          entryCount: user.recordedEntries.length,
          ...totals,
        },
        entries: user.recordedEntries,
      };
    });
  }

  async updateDonationEntry(
    entryId: string,
    currentUserId: string,
    dto: UpdateDonationEntry,
  ) {
    const existing = await this.prisma.donationEntry.findUnique({
      where: { id: entryId },
      include: {
        event: { include: { mosque: { select: { mosqueAdminId: true } } } },
      },
    });

    if (!existing) throw new NotFoundException('Donation entry not found');

    const isCreator = existing.enteredById === currentUserId;
    const isMosqueAdmin = existing.event.mosque.mosqueAdminId === currentUserId;

    if (!isCreator && !isMosqueAdmin) {
      throw new ForbiddenException('You cannot edit this entry');
    }

    const total = dto.totalAmount ?? Number(existing.totalAmount);
    const paid = dto.paidAmount ?? Number(existing.paidAmount);
    const due = Math.max(0, total - paid);

    let status: PaymentStatus = 'UNPAID';
    if (paid >= total) status = 'PAID';
    else if (paid > 0) status = 'DUE';

    return this.prisma.donationEntry.update({
      where: { id: entryId },
      data: {
        name: dto.name,
        address: dto.address,
        totalAmount: total,
        paidAmount: paid,
        dueAmount: due,
        status,
      },
    });
  }

  async deleteDonationEntry(entryId: string, currentUserId: string) {
    const existing = await this.prisma.donationEntry.findUnique({
      where: { id: entryId },
      include: {
        event: { include: { mosque: { select: { mosqueAdminId: true } } } },
      },
    });

    if (!existing) throw new NotFoundException('Donation entry not found');

    const isCreator = existing.enteredById === currentUserId;
    const isMosqueAdmin = existing.event.mosque.mosqueAdminId === currentUserId;

    if (!isCreator && !isMosqueAdmin) {
      throw new ForbiddenException('You cannot delete this entry');
    }

    return this.prisma.donationEntry.delete({
      where: { id: entryId },
    });
  }
}
