import { IsIn, IsOptional, IsUUID } from 'class-validator';
import { PageQueryDto } from '../../common/dto/page-query.dto.js';
import { FuelType, VehicleCategory } from '../../generated/prisma/enums.js';

export const VEHICLE_SORTS = [
  'createdAt',
  'registrationNumber',
  'brand',
  'customer',
  'odometerReading',
  'registrationDate',
] as const;

export class VehicleQueryDto extends PageQueryDto {
  @IsOptional()
  @IsIn(VEHICLE_SORTS)
  sortBy: (typeof VEHICLE_SORTS)[number] = 'createdAt';

  @IsOptional()
  @IsIn(Object.values(VehicleCategory))
  category?: VehicleCategory;

  @IsOptional()
  @IsIn(Object.values(FuelType))
  fuelType?: FuelType;

  @IsOptional()
  @IsUUID()
  customerId?: string;
}
