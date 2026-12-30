import { IsIn, IsOptional, IsString, IsUUID, Matches, MaxLength, IsDateString } from 'class-validator';
import { OptionalText } from '../../common/validation/transforms.js';
import { AppointmentStatus, ServiceCategory } from '../../generated/prisma/enums.js';

export const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;

export class AppointmentDto {
  @IsUUID()
  customerId: string;

  @IsOptional()
  @IsUUID()
  vehicleId?: string | null;

  @Matches(DATE_ONLY, { message: 'appointmentDate must be a date (YYYY-MM-DD)' })
  @IsDateString({ strict: true }, { message: 'appointmentDate must be a real date' })
  appointmentDate: string;

  @Matches(/^([01]\d|2[0-3]):[0-5]\d$/, { message: 'appointmentTime must be HH:mm' })
  appointmentTime: string;

  @IsIn(Object.values(ServiceCategory))
  serviceCategory: ServiceCategory;

  @OptionalText()
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  description?: string | null;

  @OptionalText()
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  notes?: string | null;

  @IsOptional()
  @IsUUID()
  assignedAdvisorId?: string | null;
}

export class AppointmentStatusDto {
  @IsIn(Object.values(AppointmentStatus))
  status: AppointmentStatus;
}
