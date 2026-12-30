import { CarFront, Plus } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { CustomerForm } from '@/features/customers/CustomerForm';
import { CustomerPicker, type PickedCustomer } from '@/features/customers/CustomerPicker';
import { useVehicleList } from '@/features/vehicles/api';
import { CategoryIcon, RegistrationPlate } from '@/features/vehicles/RegistrationPlate';
import { formatOdometer, FUEL_LABELS, vehicleTitle, type FuelType, type VehicleCategory } from '@/features/vehicles/types';
import { VehicleForm } from '@/features/vehicles/VehicleForm';
import { cn } from '@/lib/utils';

export interface PickedVehicle {
  id: string;
  registrationNumber: string;
  category: VehicleCategory;
  brand: string | null;
  model: string | null;
  fuelType: FuelType | null;
  odometerReading: number | null;
}

/** Dialog forms sit inside the page's <form> in React's tree; keep their submit from reaching it. */
const containSubmit = (event: FormEvent) => event.stopPropagation();

interface Props {
  customer: PickedCustomer | null;
  vehicle: PickedVehicle | null;
  onChange: (customer: PickedCustomer, vehicle: PickedVehicle | null) => void;
  /** Bookings may be made before the vehicle is registered; check-in may not. */
  vehicleOptional?: boolean;
}

export function CustomerVehicleSelect({ customer, vehicle, onChange, vehicleOptional }: Props) {
  const [creating, setCreating] = useState<'customer' | 'vehicle' | null>(null);
  const chooseCustomer = (next: PickedCustomer) => {
    if (next.id !== customer?.id) onChange(next, null);
  };

  return (
    <div className="grid gap-4">
      <div className="grid gap-1.5">
        <div className="flex items-center justify-between gap-2">
          <Label htmlFor="pick-customer">Customer *</Label>
          <button type="button" className="text-xs font-medium text-highlight hover:underline" onClick={() => setCreating('customer')}>
            + Register new customer
          </button>
        </div>
        <CustomerPicker id="pick-customer" value={customer} onChange={chooseCustomer} onCreateNew={() => setCreating('customer')} />
      </div>

      {customer && (
        <VehicleChoices customerId={customer.id} selected={vehicle} onSelect={(next) => onChange(customer, next)} onAdd={() => setCreating('vehicle')} optional={vehicleOptional} />
      )}

      <Dialog open={creating !== null} onOpenChange={(open) => !open && setCreating(null)}>
        <DialogContent className="max-h-[90svh] overflow-y-auto sm:max-w-2xl" onSubmit={containSubmit}>
          <DialogHeader>
            <DialogTitle>{creating === 'vehicle' ? 'Register vehicle' : 'New customer'}</DialogTitle>
            <DialogDescription>Everything already entered on this page is kept.</DialogDescription>
          </DialogHeader>
          {creating === 'customer' && (
            <CustomerForm
              onCancel={() => setCreating(null)}
              onSaved={(saved) => {
                chooseCustomer(saved);
                setCreating(null);
              }}
              onUseExisting={(match) => {
                chooseCustomer(match);
                setCreating(null);
              }}
            />
          )}
          {creating === 'vehicle' && (
            <VehicleForm
              initialCustomer={customer}
              onCancel={() => setCreating(null)}
              onSaved={(saved) => {
                onChange(saved.customer, saved);
                setCreating(null);
              }}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function VehicleChoices({ customerId, selected, onSelect, onAdd, optional }: { customerId: string; selected: PickedVehicle | null; onSelect: (vehicle: PickedVehicle | null) => void; onAdd: () => void; optional?: boolean }) {
  const query = useVehicleList(new URLSearchParams({ customerId, status: 'active', pageSize: '50' }).toString());
  const items = query.data?.items ?? [];

  return (
    <fieldset className="grid gap-1.5">
      <legend className="mb-1.5 text-sm font-medium">{optional ? 'Vehicle' : 'Vehicle *'}</legend>
      {!query.data ? (
        query.isError ? <p className="text-sm text-destructive">Vehicles could not be loaded.</p> : <Skeleton className="h-20" />
      ) : (
        <div className="grid gap-2 sm:grid-cols-2">
          {items.map((vehicle) => {
            const active = selected?.id === vehicle.id;
            return (
              <button
                key={vehicle.id}
                type="button"
                aria-pressed={active}
                onClick={() => onSelect(active && optional ? null : vehicle)}
                className={cn('flex items-center gap-3 rounded-xl border border-input bg-field p-3 text-left transition-colors hover:border-ring/50', active && 'border-highlight bg-accent ring-1 ring-highlight')}
              >
                <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-muted text-highlight"><CategoryIcon category={vehicle.category} /></span>
                <span className="grid min-w-0 gap-1">
                  <RegistrationPlate value={vehicle.registrationNumber} />
                  <span className="truncate text-xs text-muted-foreground">
                    {[vehicleTitle(vehicle), vehicle.fuelType && FUEL_LABELS[vehicle.fuelType], formatOdometer(vehicle.odometerReading)].filter(Boolean).join(' · ')}
                  </span>
                </span>
              </button>
            );
          })}
          <Button type="button" variant="outline" className="h-auto min-h-16 border-dashed" onClick={onAdd}>
            {items.length ? <Plus /> : <CarFront />} Register {items.length ? 'another' : 'a'} vehicle
          </Button>
        </div>
      )}
      {query.data && optional && !selected && <p className="text-xs text-muted-foreground">You can book without a vehicle and add it at check-in.</p>}
    </fieldset>
  );
}
