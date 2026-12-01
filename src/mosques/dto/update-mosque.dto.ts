import { IsString } from 'class-validator';

export class UpdateMosqueDto {
  @IsString()
  name: string;
  @IsString()
  address: string;
}
