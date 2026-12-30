import { Type } from 'class-transformer';
import {
  IsDateString,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { OptionalText, OptionalUpperCase, Trim } from '../../common/validation/transforms.js';
import { FuelType, TransmissionType, VehicleCategory } from '../../generated/prisma/enums.js';

export class VehicleDto {
  @IsUUID()
  customerId: string;

  @Trim()
  @IsString()
  @MaxLength(20)
  @Matches(/^(?=(?:[^A-Za-z0-9]*[A-Za-z0-9]){4})[A-Za-z0-9 .-]+$/, {
    message: 'registrationNumber needs at least 4 letters or digits',
  })
  registrationNumber: string;

  @IsIn(Object.values(VehicleCategory))
  category: VehicleCategory;

  @OptionalText()
  @IsOptional()
  @IsString()
  @MaxLength(60)
  brand?: string | null;

  @OptionalText()
  @IsOptional()
  @IsString()
  @MaxLength(60)
  model?: string | null;

  @OptionalText()
  @IsOptional()
  @IsString()
  @MaxLength(60)
  variant?: string | null;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1900)
  @Max(2200)
  manufacturingYear?: number | null;

  @IsOptional()
  @IsIn(Object.values(FuelType))
  fuelType?: FuelType | null;

  @OptionalUpperCase()
  @IsOptional()
  @IsString()
  @MaxLength(30)
  chassisNumber?: string | null;

  @OptionalUpperCase()
  @IsOptional()
  @IsString()
  @MaxLength(30)
  engineNumber?: string | null;

  @IsOptional()
  @IsIn(Object.values(TransmissionType))
  transmissionType?: TransmissionType | null;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(9_999_999)
  odometerReading?: number | null;

  @OptionalText()
  @IsOptional()
  @IsString()
  @MaxLength(40)
  color?: string | null;

  /** YYYY-MM-DD */
  @OptionalText()
  @IsOptional()
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'registrationDate must be a date (YYYY-MM-DD)' })
  @IsDateString({ strict: true }, { message: 'registrationDate must be a real date' })
  registrationDate?: string | null;

  @OptionalText()
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  notes?: string | null;
}
