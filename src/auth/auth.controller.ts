import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import { AuthService } from './auth.service.js';
import { ResponseMessage } from '../common/decorators/response-message.decorators.js';
import { RegisterMosqueAdminDto } from './dto/register-mosque-admin.dto.js';
import { RegisterUserDto } from './dto/register-user.dto.js';
import { UpdateUserApprovalDto, UpdateUserDto } from './dto/update-user.dto.js';
import { LoginDto } from './dto/login.dto.js';
import { RefreshTokenDto } from './dto/refreshToken.dto.js';
import { JwtStrategy } from '../common/strategis/jwt.strategis.js';
import { Role } from '../generated/prisma/enums.js';
import { Roles } from '../common/decorators/roles.decorator.js';
import { RoleGuard } from '../common/guards/roles.guards.js';
import { AuthGuard } from '@nestjs/passport';
import { RegisterSuperAdminDto } from './dto/register-admin.dto.js';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('/rgstr/71937/spr-admn')
  @ResponseMessage('Super Admin registered successfully')
  async registerSuperAdmin(@Body() dto: RegisterSuperAdminDto) {
    return await this.authService.registerSuperAdmin(dto);
  }

  @Post('/register/mosque-admin')
  @ResponseMessage('Registration submitted. Pending Super Admin approval')
  async registerMosqueAdmin(@Body() dto: RegisterMosqueAdminDto) {
    return await this.authService.registerMosqueAdmin(dto);
  }

  @Post('/register/user')
  @ResponseMessage('Registration submitted. Pending Mosque Admin approval')
  async registerUser(@Body() dto: RegisterUserDto) {
    return await this.authService.registerUser(dto);
  }

  @Put('/update/user/:id')
  @UseGuards(AuthGuard('jwt'), RoleGuard)
  @Roles(Role.SUPER_ADMIN, Role.MOSQUE_ADMIN, Role.GENERAL_USER)
  @ResponseMessage('your name has been updated successfully')
  async updateUser(@Param('id') id: string, @Body() dto: UpdateUserDto) {
    return await this.authService.updateUser(id, dto);
  }

  @Put('/approve-or-not/general-user/:id')
  @UseGuards(AuthGuard('jwt'), RoleGuard)
  @Roles(Role.SUPER_ADMIN, Role.MOSQUE_ADMIN)
  @ResponseMessage('General user has been updated successfully')
  async approveGeneralUserOrNot(
    @Param('id') id: string,
    @Body() dto: UpdateUserApprovalDto,
  ) {
    return await this.authService.approveGeneralUserOrNot(id, dto);
  }

  @Put('/approve-or-not/mosque-admin/:id')
  @UseGuards(AuthGuard('jwt'), RoleGuard)
  @Roles(Role.SUPER_ADMIN)
  @ResponseMessage('Mosque Admin has been updated successfully')
  async approveMosqueAdminOrNot(
    @Param('id') id: string,
    @Body() dto: UpdateUserApprovalDto,
  ) {
    return await this.authService.approveMosqueAdminOrNot(id, dto);
  }

  @Post('/login')
  @HttpCode(HttpStatus.OK)
  @ResponseMessage('user login successfully')
  async login(@Body() dto: LoginDto) {
    return await this.authService.login(dto);
  }

  @Post('logout')
  @ResponseMessage('Logged out successfully', HttpStatus.OK)
  async logout(@Body() refreshTokenDto: RefreshTokenDto) {
    return await this.authService.logout(refreshTokenDto.refreshToken);
  }
}
