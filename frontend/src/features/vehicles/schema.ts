import { z } from 'zod';
import type { Vehicle } from './types';

// Keep in step with backend/src/vehicles/dto/vehicle.dto.ts
const optional = (max: number) => z.string().trim().max(max, `Use at most ${max} characters`);
const maxYear = new Date().getFullYear() + 1;

export const vehicleSchema = z.object({
  customerId: z.string().min(1, 'Select the owner of this vehicle'),
  registrationNumber: z
    .string()
    .trim()
    .min(1, 'Registration number is required')
    .max(20, 'Registration number is too long')
    .regex(/^[A-Za-z0-9 .-]+$/, 'Use letters, numbers, spaces or hyphens only')
    .refine((v) => v.replace(/[^A-Za-z0-9]/g, '').length >= 4, 'Enter at least 4 letters or digits'),
  category: z.enum(['CAR', 'BIKE'], 'Select car or bike'),
  brand: optional(60),
  model: optional(60),
  variant: optional(60),
  manufacturingYear: z
    .string()
    .trim()
    .refine((v) => v === '' || (/^\d{4}$/.test(v) && Number(v) >= 1900 && Number(v) <= maxYear), `Enter a year between 1900 and ${maxYear}`),
  fuelType: z.string(),
  chassisNumber: optional(30),
  engineNumber: optional(30),
  transmissionType: z.string(),
  odometerReading: z.string().trim().refine((v) => v === '' || /^\d{1,7}$/.test(v), 'Enter the reading in whole kilometres'),
  color: optional(40),
  registrationDate: z.string(),
  notes: optional(1000),
});

export type VehicleFormValues = z.input<typeof vehicleSchema>;
export type VehicleValues = z.output<typeof vehicleSchema>;

export const toVehicleValues = (vehicle?: Vehicle, customerId = ''): VehicleFormValues => ({
  customerId: vehicle?.customer.id ?? customerId,
  registrationNumber: vehicle?.registrationNumber ?? '',
  category: vehicle?.category ?? 'CAR',
  brand: vehicle?.brand ?? '',
  model: vehicle?.model ?? '',
  variant: vehicle?.variant ?? '',
  manufacturingYear: vehicle?.manufacturingYear?.toString() ?? '',
  fuelType: vehicle?.fuelType ?? '',
  chassisNumber: vehicle?.chassisNumber ?? '',
  engineNumber: vehicle?.engineNumber ?? '',
  transmissionType: vehicle?.transmissionType ?? '',
  odometerReading: vehicle?.odometerReading?.toString() ?? '',
  color: vehicle?.color ?? '',
  registrationDate: vehicle?.registrationDate ?? '',
  notes: vehicle?.notes ?? '',
});

/** Empty strings become null, and numeric fields become numbers. */
export const toVehiclePayload = (values: VehicleValues) => ({
  ...values,
  fuelType: values.fuelType || null,
  transmissionType: values.transmissionType || null,
  manufacturingYear: values.manufacturingYear ? Number(values.manufacturingYear) : null,
  odometerReading: values.odometerReading ? Number(values.odometerReading) : null,
});
