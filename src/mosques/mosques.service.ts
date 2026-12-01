import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { MosqueWhereInput } from '../generated/prisma/models.js';
import { ApprovalStatus } from '../generated/prisma/enums.js';
import { UpdateMosqueDto } from './dto/update-mosque.dto.js';

@Injectable()
export class MosquesService {
  constructor(private readonly prisma: PrismaService) {}

  async getMosqueList() {
    return await this.prisma.mosque.findMany({
      where: {
        status: ApprovalStatus.APPROVED,
      },
    });
  }

  async getMosqueById(mosqueId: string) {
    const mosqueById = await this.prisma.mosque.findUnique({
      where: {
        id: mosqueId,
        status: ApprovalStatus.APPROVED,
      },
    });
    if (!mosqueById) {
      throw new NotFoundException(
        `Any active mosque with is this id: ${mosqueId} is not found`,
      );
    }
    return mosqueById;
  }

  async updateMosque(mosqueId: string, dto: UpdateMosqueDto) {
    const isExist = await this.getMosqueById(mosqueId);
    if (!isExist) {
      throw new NotFoundException(
        `Any active mosque with is this id: ${mosqueId} is not found`,
      );
    }
    return await this.prisma.mosque.update({
      where: {
        id: mosqueId,
      },
      data: dto,
    });
  }
}
