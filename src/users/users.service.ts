import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { ApprovalStatus, Role } from '../generated/prisma/enums.js';
import { UserSelect, UserWhereInput } from '../generated/prisma/models.js';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}
  private readonly select: UserSelect = {
    id: true,
    fullName: true,
    phoneNumber: true,
    role: true,
    approvalStatus: true,
    adminMosque: {
      select: {
        id: true,
        name: true,
        address: true,
        status: true,
      },
    },
  } satisfies UserSelect;

  private readonly mosqueSelect = {
    id: true,
    name: true,
    address: true,
    status: true,
  };

  private readonly userBaseSelect = {
    id: true,
    fullName: true,
    phoneNumber: true,
    role: true,
    approvalStatus: true,
  };

  async retrieveUsers(status?: ApprovalStatus, role?: Role) {
    const where: UserWhereInput = {
      ...(status && { approvalStatus: status }),
      ...(role && { role: role }),
    };

    if (role === Role.MOSQUE_ADMIN) {
      return await this.prisma.user.findMany({
        where,
        select: {
          ...this.userBaseSelect,
          adminMosque: { select: this.mosqueSelect },
        },
      });
    }
    return await this.prisma.user.findMany({
      where,
      select: {
        ...this.userBaseSelect,
        mosque: { select: this.mosqueSelect },
      },
    });
  }

  async retrieveUserById(userId: string) {
    const mosqueAdmin = this.prisma.user.findUnique({
      where: {
        id: userId,
      },
      select: {
        ...this.userBaseSelect,
        adminMosque: { select: this.mosqueSelect },
        mosque: { select: this.mosqueSelect },
      },
    });
    if (!mosqueAdmin) {
      throw new NotFoundException(`User is not found with this ${userId}`);
    }
    return mosqueAdmin;
  }

  async retrieveUserListByMosqueId(id: string) {
    const userList = await this.prisma.user.findMany({
      where: {
        mosqueId: id,
      },
      select: this.userBaseSelect,
    });
    return userList;
  }

  async retriveUsserByPhoneNumber(phNumber: string) {
    const isUserExist = await this.prisma.user.findUnique({
      where: {
        phoneNumber: phNumber,
      },
      select: this.userBaseSelect
    });

    if(!isUserExist){
      throw new NotFoundException(`there is no registered user with this ${phNumber} phone number`)
    }
  }

  async verifyPassword(planPassword: string, hashPassword: string){}
}
