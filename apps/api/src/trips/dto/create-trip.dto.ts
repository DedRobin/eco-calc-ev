import { IsDateString, IsNumber, IsPositive } from "class-validator";

export class CreateTripDto {
  @IsDateString()
  tripDate!: string;

  @IsNumber()
  @IsPositive()
  distanceKm!: number;

  @IsNumber()
  @IsPositive()
  consumptionKwhPer100Km!: number;
}
