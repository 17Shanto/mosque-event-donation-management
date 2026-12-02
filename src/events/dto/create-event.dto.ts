import { IsDate, IsString, IsUUID } from "class-validator";

export class CreateEventDto {
    @IsString()
    title: string;

    @IsString()
    description: string;

    @IsDate()
    eventDate: Date;

    @IsUUID()
    mosqueId: string;
}