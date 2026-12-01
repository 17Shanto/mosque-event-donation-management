import { IsEnum, IsString } from 'class-validator';
import { ApprovalStatus } from '../../generated/prisma/enums.js';

export class UpdateUserDto {
  @IsString()
  fullName: string;
}

export class UpdateUserApprovalDto {
  @IsEnum(ApprovalStatus, {
    message: 'approval status must be APPROVED or  REJECTED',
  })
  approvalStatus: ApprovalStatus;
}
