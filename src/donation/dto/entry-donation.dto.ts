import { IsDecimal, IsString } from 'class-validator';

export class EntryDonationDto {
  @IsString()
  name: string;

  @IsString()
  address: string;

  @IsDecimal()
  totalAmount: number;

  @IsDecimal()
  paidAmount?: number;
}
