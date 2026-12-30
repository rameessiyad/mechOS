import { IsIn, IsOptional, IsUUID, Matches } from 'class-validator';
import { DATE_ONLY } from '../../appointments/dto/appointment.dto.js';
import { ListQueryBaseDto } from '../../common/dto/page-query.dto.js';
import { JobCardStatus, VehicleCategory } from '../../generated/prisma/enums.js';

export const JOB_CARD_SORTS = [
  'createdAt',
  'jobCardNumber',
  'customer',
  'expectedDeliveryAt',
  'status',
] as const;

export class JobCardQueryDto extends ListQueryBaseDto {
  @IsOptional()
  @IsIn(JOB_CARD_SORTS)
  sortBy: (typeof JOB_CARD_SORTS)[number] = 'createdAt';

  @IsOptional()
  @IsIn(Object.values(JobCardStatus))
  status?: JobCardStatus;

  @IsOptional()
  @IsUUID()
  mechanicId?: string;

  /** Created on or after / on or before these workshop-local dates. */
  @IsOptional()
  @Matches(DATE_ONLY)
  from?: string;

  @IsOptional()
  @Matches(DATE_ONLY)
  to?: string;
}

export class TemplateQueryDto {
  @IsIn(Object.values(VehicleCategory))
  category: VehicleCategory;
}
