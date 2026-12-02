import { IsDate, IsString, IsUUID } from "class-validator";

export class UpdateEventDto {
    @IsString()
    title: string;

    @IsString()
    description: string;

    @IsDate()
    eventDate: Date;
}