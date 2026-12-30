import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayUnique,
  IsArray,
  IsBoolean,
  IsDateString,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';
import { OptionalText, Trim } from '../../common/validation/transforms.js';
import { FuelLevel, InspectionResult, JobCardStatus } from '../../generated/prisma/enums.js';

export class ComplaintDto {
  @IsOptional()
  @IsUUID()
  id?: string;

  @Trim()
  @IsString()
  @IsNotEmpty()
  @MaxLength(500)
  description: string;

  @OptionalText()
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  notes?: string | null;
}

export class InspectionItemDto {
  @Trim()
  @IsString()
  @IsNotEmpty()
  @MaxLength(40)
  category: string;

  @Trim()
  @IsString()
  @IsNotEmpty()
  @MaxLength(80)
  itemName: string;

  @IsOptional()
  @IsIn(Object.values(InspectionResult))
  result?: InspectionResult | null;

  @OptionalText()
  @IsOptional()
  @IsString()
  @MaxLength(500)
  remarks?: string | null;
}

export class AccessoryDto {
  @Trim()
  @IsString()
  @IsNotEmpty()
  @MaxLength(80)
  accessoryName: string;

  @OptionalText()
  @IsOptional()
  @IsString()
  @MaxLength(300)
  notes?: string | null;
}

/** Fields that can be changed after check-in. Omitted means unchanged; null or "" clears. */
export class UpdateJobCardDto {
  @IsOptional()
  @IsIn(Object.values(FuelLevel))
  fuelLevel?: FuelLevel | null;

  @OptionalText()
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  vehicleCondition?: string | null;

  @OptionalText()
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  inspectionNotes?: string | null;

  @OptionalText()
  @IsOptional()
  @IsDateString()
  expectedDeliveryAt?: string | null;

  @OptionalText()
  @IsOptional()
  @IsUUID()
  assignedAdvisorId?: string | null;

  @OptionalText()
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  internalNotes?: string | null;

  @OptionalText()
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  customerNotes?: string | null;
}

export class CheckInDto extends UpdateJobCardDto {
  @IsUUID()
  customerId: string;

  @IsUUID()
  vehicleId: string;

  @IsOptional()
  @IsUUID()
  appointmentId?: string | null;

  @IsInt()
  @Min(0)
  @Max(9_999_999)
  odometerReading: number;

  /** Set after the user has confirmed that a lower reading is correct. */
  @IsOptional()
  @IsBoolean()
  confirmLowerOdometer?: boolean;

  @IsArray()
  @ArrayMaxSize(50)
  @ValidateNested({ each: true })
  @Type(() => ComplaintDto)
  complaints: ComplaintDto[];

  @IsArray()
  @ArrayMaxSize(100)
  @ValidateNested({ each: true })
  @Type(() => InspectionItemDto)
  inspections: InspectionItemDto[];

  @IsArray()
  @ArrayMaxSize(50)
  @ValidateNested({ each: true })
  @Type(() => AccessoryDto)
  accessories: AccessoryDto[];

  @IsArray()
  @ArrayMaxSize(10)
  @ArrayUnique()
  @IsUUID(undefined, { each: true })
  mechanicIds: string[];
}

export class ComplaintsDto {
  @IsArray()
  @ArrayMaxSize(50)
  @ValidateNested({ each: true })
  @Type(() => ComplaintDto)
  items: ComplaintDto[];
}

export class InspectionDto {
  @IsArray()
  @ArrayMaxSize(100)
  @ValidateNested({ each: true })
  @Type(() => InspectionItemDto)
  items: InspectionItemDto[];

  @OptionalText()
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  inspectionNotes?: string | null;
}

export class AccessoriesDto {
  @IsArray()
  @ArrayMaxSize(50)
  @ValidateNested({ each: true })
  @Type(() => AccessoryDto)
  items: AccessoryDto[];
}

export class MechanicsDto {
  @IsArray()
  @ArrayMaxSize(10)
  @ArrayUnique()
  @IsUUID(undefined, { each: true })
  mechanicIds: string[];
}

export class JobCardStatusDto {
  @IsIn(Object.values(JobCardStatus))
  status: JobCardStatus;

  @OptionalText()
  @IsOptional()
  @IsString()
  @MaxLength(500)
  remarks?: string | null;
}
