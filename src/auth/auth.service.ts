import {
  BadRequestException,
  ConflictException,
  HttpException,
  HttpStatus,
  Inject,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { RegisterMosqueAdminDto } from './dto/register-mosque-admin.dto.js';
import { PasswordHasher } from '@nestjs/authentication';
import { ApprovalStatus, Role } from '../generated/prisma/enums.js';
import { RegisterUserDto } from './dto/register-user.dto.js';
import { UpdateUserApprovalDto, UpdateUserDto } from './dto/update-user.dto.js';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { Redis } from 'ioredis';
import { LoginDto } from './dto/login.dto.js';
import { UsersService } from '../users/users.service.js';
import { RegisterSuperAdminDto } from './dto/register-admin.dto.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly usersService: UsersService,
    private readonly passwordHasher: PasswordHasher,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    @Inject('REDIS_CLIENT') private readonly redisClient: Redis,
  ) {}

  async generateTokenPair(userId: string, phoneNumber: string) {
    const tokenId = crypto.randomUUID();
    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(
        { sub: userId, phoneNumber, jti: tokenId },
        {
          secret:
            this.configService.get<string>('JWT_ACCESS_SECRET') ||
            'access-secret',
          expiresIn: (this.configService.get<string>(
            'ACCESS_TOKEN_EXPIRES_AT',
          ) || '15m') as any,
        },
      ),
      this.jwtService.signAsync(
        { sub: userId, phoneNumber, jti: tokenId },
        {
          secret:
            this.configService.get<string>('JWT_REFRESH_SECRET') ||
            'refresh-secret',
          expiresIn: (this.configService.get<string>(
            'REFRESH_TOKEN_EXPIRES_AT',
          ) || '7d') as any,
        },
      ),
    ]);
    const sevenDaysInSeconds = 7 * 24 * 60 * 60;
    await this.redisClient.set(
      `refresh_token:${userId}:${tokenId}`,
      'valid',
      'EX',
      sevenDaysInSeconds,
    );
    return { accessToken, refreshToken };
  }

  async login(dto: LoginDto) {
    const { phoneNumber, password } = dto;
    const user = await this.usersService.retriveUsserByPhoneNumber(phoneNumber);

    if (!user) {
      throw new NotFoundException(
        `There is no registered user with this ${phoneNumber} or If you registered already wait for the admin approval.`,
      );
    }
    const isPasswordMatch = await this.passwordHasher.verify(
      password,
      user?.passwordHash,
    );

    if (!isPasswordMatch) {
      throw new BadRequestException(
        'Password did not  match. Please try again',
      );
    }

    const { passwordHash, ...userWithOutPassword } = user;
    const tokens = await this.generateTokenPair(user.id, user.phoneNumber);
    return {
      ...tokens,
      userWithOutPassword,
    };
  }

  async logout(refreshTokenStr: string) {
    let payload: { sub: string; jti: string };

    try {
      payload = await this.jwtService.verifyAsync(refreshTokenStr, {
        secret:
          this.configService.get<string>('JWT_REFRESH_SECRET') ||
          'refresh-secret',
      });
    } catch (error) {
      throw new UnauthorizedException('Token is already expired or invalid');
    }

    const redisKey = `refresh_token:${payload.sub}:${payload.jti}`;

    try {
      const deletedCount = await this.redisClient.del(redisKey);
    } catch (redisError) {
      console.error('Redis error during logout:', redisError);
      throw redisError; // Surfaces the real Redis error instead of 401
    }

    return {};
  }

  async registerSuperAdmin(dto: RegisterSuperAdminDto) {
    const existingUser = await this.prisma.user.findUnique({
      where: {
        phoneNumber: dto.phoneNumber,
      },
    });

    if (existingUser) {
      throw new ConflictException('Phone number is already registered.');
    }
    const passwordHash = await this.passwordHasher.hash(dto.password);

    const createSuperAdmin = await this.prisma.user.create({
      data: {
        fullName: dto.fullName,
        phoneNumber: dto.phoneNumber,
        passwordHash,
        role: Role.SUPER_ADMIN,
        approvalStatus: ApprovalStatus.APPROVED,
      },
      select: {
        id: true,
        fullName: true,
        phoneNumber: true,
        role: true,
        approvalStatus: true,
      },
    });

    return createSuperAdmin;
  }

  async registerMosqueAdmin(dto: RegisterMosqueAdminDto) {
    const existingUser = await this.prisma.user.findUnique({
      where: {
        phoneNumber: dto.phoneNumber,
      },
    });

    if (existingUser) {
      throw new ConflictException('Phone number is already registered.');
    }

    const passwordHash = await this.passwordHasher.hash(dto.password);

    const createAdmin = await this.prisma.user.create({
      data: {
        fullName: dto.fullName,
        phoneNumber: dto.phoneNumber,
        passwordHash,
        role: Role.MOSQUE_ADMIN,
        approvalStatus: ApprovalStatus.PENDING,
        adminMosque: {
          create: {
            name: dto.mosque.name,
            address: dto.mosque.address,
            status: ApprovalStatus.PENDING,
          },
        },
      },
      select: {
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
      },
    });

    return createAdmin;
  }

  async registerUser(dto: RegisterUserDto) {
    const existingUser = await this.prisma.user.findUnique({
      where: {
        phoneNumber: dto.phoneNumber,
      },
    });

    if (existingUser) {
      throw new ConflictException('Phone number is already registered.');
    }
    const { password, ...userData } = dto;
    const passwordHash = await this.passwordHasher.hash(password);
    const newUser = {
      passwordHash,
      ...userData,
    };

    const createUser = await this.prisma.user.create({
      data: newUser,
      select: {
        id: true,
        fullName: true,
        phoneNumber: true,
        role: true,
        approvalStatus: true,
        mosqueId: true,
      },
    });

    return createUser;
  }

  async updateUser(userId: string, dto: UpdateUserDto) {
    return this.prisma.user.update({
      where: {
        id: userId,
      },
      data: dto,
    });
  }

  async approveMosqueAdminOrNot(userId: string, dto: UpdateUserApprovalDto) {
    return this.prisma.$transaction(async (tx) => {
      const user = await tx.user.findUnique({
        where: {
          id: userId,
        },
        select: {
          id: true,
          role: true,
          approvalStatus: true,
          adminMosque: {
            select: {
              id: true,
              status: true,
            },
          },
        },
      });

      // console.log(user);

      if (!user || user.role !== Role.MOSQUE_ADMIN || !user.adminMosque) {
        throw new NotFoundException(
          `Mosque admin is not found with this id : ${userId}`,
        );
      }

      if (
        user.approvalStatus ===
        (ApprovalStatus.APPROVED || ApprovalStatus.REJECTED)
      ) {
        throw new BadRequestException(
          `Mosque admin is already ${user.approvalStatus}`,
        );
      }

      const updateAdmin = await tx.user.update({
        where: { id: user.id },
        data: {
          approvalStatus: dto.approvalStatus,
        },
        select: {
          id: true,
          fullName: true,
          phoneNumber: true,
          role: true,
          approvalStatus: true,
        },
      });

      const updatedMosque = await tx.mosque.update({
        where: { mosqueAdminId: user.id },
        data: { status: dto.approvalStatus },
        select: {
          id: true,
          name: true,
          address: true,
          status: true,
        },
      });

      return {
        message: `Mosque Admin and Mosque have been ${dto.approvalStatus.toLowerCase()}.`,
        admin: updateAdmin,
        mosque: updatedMosque,
      };
    });
  }

  async approveGeneralUserOrNot(userId: string, dto: UpdateUserApprovalDto) {
    const user = await this.prisma.user.findUnique({
      where: {
        id: userId,
      },
      select: {
        id: true,
        approvalStatus: true,
      },
    });

    if (!user) {
      throw new NotFoundException(
        `General user is not found with this id : ${userId}`,
      );
    }

    if (user.approvalStatus === dto.approvalStatus) {
      throw new BadRequestException(`user is already ${user.approvalStatus}`);
    }

    const updateUser = await this.prisma.user.update({
      where: {
        id: userId,
      },
      data: {
        approvalStatus: dto.approvalStatus,
      },
      select: {
        id: true,
        fullName: true,
        phoneNumber: true,
        role: true,
        approvalStatus: true,
      },
    });
    return updateUser;
  }
}
