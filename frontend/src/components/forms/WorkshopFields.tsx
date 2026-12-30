import type { FieldErrors, UseFormRegisterReturn } from 'react-hook-form';
import type { WorkshopValues } from '@/lib/validation';
import { TextField } from './TextField';

interface WorkshopFieldsProps {
  /** Lets the same fields work at the form root or nested under `workshop`. */
  field: (name: keyof WorkshopValues) => UseFormRegisterReturn;
  errors: FieldErrors<WorkshopValues> | undefined;
}

export function WorkshopFields({ field, errors }: WorkshopFieldsProps) {
  return (
    <div className="grid gap-x-5 gap-y-4.5 sm:grid-cols-2">
      <TextField className="sm:col-span-2" label="Workshop name" autoComplete="organization" {...field('name')} error={errors?.name?.message} />
      <TextField label="Phone" type="tel" autoComplete="tel" {...field('phone')} error={errors?.phone?.message} />
      <TextField label="Business email" type="email" {...field('email')} error={errors?.email?.message} />
      <TextField className="sm:col-span-2" label="Address" autoComplete="street-address" {...field('address')} error={errors?.address?.message} />
      <TextField label="City" autoComplete="address-level2" {...field('city')} error={errors?.city?.message} />
      <TextField label="State" autoComplete="address-level1" {...field('state')} error={errors?.state?.message} />
      <TextField label="PIN code" inputMode="numeric" autoComplete="postal-code" {...field('pincode')} error={errors?.pincode?.message} />
      <TextField label="GSTIN (optional)" autoCapitalize="characters" {...field('gstNumber')} error={errors?.gstNumber?.message} />
    </div>
  );
}
