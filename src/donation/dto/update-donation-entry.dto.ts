import { IsDecimal, IsString } from 'class-validator';

export class UpdateDonationEntry {
  @IsString()
  name?: string;

  @IsString()
  address?: string;

  @IsDecimal()
  totalAmount?: number;

  @IsDecimal()
  paidAmount?: number;
}
