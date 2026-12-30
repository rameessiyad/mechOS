import { IsIn, IsOptional, Matches } from 'class-validator';
import { ListQueryBaseDto } from '../../common/dto/page-query.dto.js';
import { AppointmentStatus, ServiceCategory } from '../../generated/prisma/enums.js';
import { DATE_ONLY } from './appointment.dto.js';

export const APPOINTMENT_SORTS = ['date', 'appointmentNumber', 'customer', 'createdAt'] as const;

export class AppointmentQueryDto extends ListQueryBaseDto {
  @IsOptional()
  @IsIn(APPOINTMENT_SORTS)
  sortBy: (typeof APPOINTMENT_SORTS)[number] = 'date';

  @IsOptional()
  @IsIn(Object.values(AppointmentStatus))
  status?: AppointmentStatus;

  @IsOptional()
  @IsIn(Object.values(ServiceCategory))
  serviceCategory?: ServiceCategory;

  @IsOptional()
  @Matches(DATE_ONLY)
  from?: string;

  @IsOptional()
  @Matches(DATE_ONLY)
  to?: string;
}

export class CalendarQueryDto {
  @Matches(DATE_ONLY)
  from: string;

  @Matches(DATE_ONLY)
  to: string;

  @IsOptional()
  @IsIn(Object.values(AppointmentStatus))
  status?: AppointmentStatus;

  @IsOptional()
  @IsIn(Object.values(ServiceCategory))
  serviceCategory?: ServiceCategory;
}
