import { z } from 'zod';
import type { Customer } from './types';

// Keep in step with backend/src/customers/dto/customer.dto.ts
const stripPhone = (value: string) => value.replace(/[\s\-().]/g, '');
const isPhone = (value: string) => /^\+?[0-9]{7,15}$/.test(stripPhone(value));
const GSTIN = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;

const optional = (max: number) => z.string().trim().max(max, `Use at most ${max} characters`);

export const customerSchema = z.object({
  customerType: z.enum(['INDIVIDUAL', 'BUSINESS']),
  name: z.string().trim().min(1, 'Customer name is required').max(120, 'Name is too long'),
  phone: z.string().trim().min(1, 'Phone number is required').refine(isPhone, 'Enter a valid phone number'),
  alternatePhone: z.string().trim().refine((v) => v === '' || isPhone(v), 'Enter a valid phone number'),
  email: z.string().trim().refine((v) => v === '' || z.email().safeParse(v).success, 'Enter a valid email address'),
  address: optional(300),
  city: optional(80),
  state: optional(80),
  pincode: z.string().trim().refine((v) => v === '' || /^[1-9][0-9]{5}$/.test(v), 'Enter a 6 digit PIN code'),
  gstNumber: z.string().trim().toUpperCase().refine((v) => v === '' || GSTIN.test(v), 'Enter a valid 15 character GSTIN'),
  notes: optional(1000),
});

export type CustomerValues = z.infer<typeof customerSchema>;

export const toCustomerValues = (customer?: Customer): CustomerValues => ({
  customerType: customer?.customerType ?? 'INDIVIDUAL',
  name: customer?.name ?? '',
  phone: customer?.phone ?? '',
  alternatePhone: customer?.alternatePhone ?? '',
  email: customer?.email ?? '',
  address: customer?.address ?? '',
  city: customer?.city ?? '',
  state: customer?.state ?? '',
  pincode: customer?.pincode ?? '',
  gstNumber: customer?.gstNumber ?? '',
  notes: customer?.notes ?? '',
});
