import { Bike, Car } from 'lucide-react';
import { cn } from '@/lib/utils';
import { CATEGORY_LABELS, type VehicleCategory } from './types';

export function CategoryIcon({ category, className }: { category: VehicleCategory; className?: string }) {
  const Icon = category === 'BIKE' ? Bike : Car;
  return <Icon aria-label={CATEGORY_LABELS[category]} className={cn('size-4', className)} />;
}

/** The registration number styled like a number plate. */
export function RegistrationPlate({ value, className }: { value: string; className?: string }) {
  return (
    <span className={cn('inline-block w-fit rounded-md border border-l-[3px] border-input border-l-primary bg-field px-2 py-0.5 font-mono text-[0.8rem] font-semibold tracking-wider whitespace-nowrap', className)}>
      {value}
    </span>
  );
}
