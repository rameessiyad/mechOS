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
    <span className={cn('inline-block rounded-md border-2 border-foreground/20 bg-field px-2.5 py-0.5 font-mono text-sm font-semibold tracking-wider whitespace-nowrap', className)}>
      {value}
    </span>
  );
}
