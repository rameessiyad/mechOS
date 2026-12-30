import { z } from 'zod';

// Keep in step with backend/src/common/validation/patterns.ts
const PHONE = /^\+?[0-9][0-9\s-]{6,18}$/;
const PINCODE = /^[1-9][0-9]{5}$/;
const GSTIN = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;

const required = (label: string, max: number) =>
  z.string().trim().min(1, `${label} is required`).max(max, `${label} is too long`);

export const emailSchema = z.string().trim().min(1, 'Email is required').pipe(z.email('Enter a valid email'));

export const newPasswordSchema = z
  .string()
  .min(10, 'Use at least 10 characters')
  .max(128, 'Use at most 128 characters')
  .regex(/^(?=.*[A-Za-z])(?=.*[0-9])/, 'Include at least one letter and one number');

export const nameSchema = required('Name', 80);

export const workshopSchema = z.object({
  name: required('Workshop name', 120),
  phone: z.string().trim().regex(PHONE, 'Enter a valid phone number'),
  email: emailSchema,
  address: required('Address', 300),
  city: required('City', 80),
  state: required('State', 80),
  pincode: z.string().trim().regex(PINCODE, 'Enter a 6 digit PIN code'),
  gstNumber: z
    .string()
    .trim()
    .toUpperCase()
    .refine((value) => value === '' || GSTIN.test(value), 'Enter a valid 15 character GSTIN'),
});

export type WorkshopValues = z.infer<typeof workshopSchema>;
