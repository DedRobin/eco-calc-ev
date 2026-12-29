import { RangeStandard } from "@prisma/client";
import {
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsPositive,
  IsString,
} from "class-validator";

export class CreateCarDto {
  @IsString()
  @IsNotEmpty()
  name!: string;

  @IsNumber()
  @IsPositive()
  batteryCapacityKwh!: number;

  @IsNumber()
  @IsPositive()
  passportRangeKm!: number;

  @IsEnum(RangeStandard)
  rangeStandard!: RangeStandard;
}
