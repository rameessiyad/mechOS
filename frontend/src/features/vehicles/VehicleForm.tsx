import { zodResolver } from '@hookform/resolvers/zod';
import { Car, FileText, Gauge, UserRound } from 'lucide-react';
import { useState } from 'react';
import { useController, useForm } from 'react-hook-form';
import { Link } from 'react-router';
import { Alert, Spinner } from '@/components/feedback/States';
import { FormSection } from '@/components/forms/FormSection';
import { SelectField } from '@/components/forms/SelectField';
import { TextareaField } from '@/components/forms/TextareaField';
import { TextField } from '@/components/forms/TextField';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { CustomerForm } from '@/features/customers/CustomerForm';
import { CustomerPicker, type PickedCustomer } from '@/features/customers/CustomerPicker';
import { ApiError, getErrorMessage } from '@/lib/api-client';
import { toast } from '@/lib/toast';
import { cn } from '@/lib/utils';
import { useSaveVehicle } from './api';
import { CategoryIcon } from './RegistrationPlate';
import { toVehiclePayload, toVehicleValues, vehicleSchema } from './schema';
import { CATEGORY_LABELS, FUEL_LABELS, toOptions, TRANSMISSION_LABELS, type Vehicle, type VehicleCategory } from './types';

interface VehicleFormProps {
  vehicle?: Vehicle;
  initialCustomer: PickedCustomer | null;
  onSaved: (vehicle: Vehicle) => void;
  onCancel: () => void;
}

export function VehicleForm({ vehicle, initialCustomer, onSaved, onCancel }: VehicleFormProps) {
  const save = useSaveVehicle(vehicle?.id);
  const [customer, setCustomer] = useState<PickedCustomer | null>(initialCustomer);
  const [creating, setCreating] = useState(false);
  const { register, control, handleSubmit, formState } = useForm({
    resolver: zodResolver(vehicleSchema),
    defaultValues: toVehicleValues(vehicle, initialCustomer?.id),
  });
  const { errors } = formState;
  const owner = useController({ control, name: 'customerId' });
  const category = useController({ control, name: 'category' });

  const chooseCustomer = (next: PickedCustomer) => {
    setCustomer(next);
    owner.field.onChange(next.id);
  };

  const existing =
    save.error instanceof ApiError && save.error.status === 409
      ? (save.error.data as { existingVehicle?: { id: string } } | undefined)?.existingVehicle
      : undefined;

  return (
    <>
      <form
        noValidate
        className="grid gap-8"
        onSubmit={handleSubmit((values) =>
          save.mutate(toVehiclePayload(values), {
            onSuccess: (saved) => {
              toast.success(vehicle ? 'Vehicle updated.' : `${saved.registrationNumber} registered.`);
              onSaved(saved);
            },
          }),
        )}
      >
        <FormSection icon={UserRound} title="Customer">
          <div className="grid gap-1.5 sm:col-span-2">
            <Label htmlFor="vehicle-owner">Owner *</Label>
            <CustomerPicker id="vehicle-owner" value={customer} onChange={chooseCustomer} onCreateNew={() => setCreating(true)} invalid={Boolean(errors.customerId)} />
            {errors.customerId && <p className="text-xs text-destructive">{errors.customerId.message}</p>}
          </div>
        </FormSection>

        <FormSection icon={Car} title="Basic details">
          <TextField label="Registration number *" placeholder="KL 07 AB 1234" className="[&_input]:font-mono [&_input]:uppercase [&_input]:placeholder:normal-case" autoCapitalize="characters" {...register('registrationNumber')} error={errors.registrationNumber?.message} />
          <div className="grid content-start gap-1.5">
            <Label id="vehicle-category">Vehicle category *</Label>
            <div role="radiogroup" aria-labelledby="vehicle-category" className="grid grid-cols-2 gap-2">
              {(Object.keys(CATEGORY_LABELS) as VehicleCategory[]).map((value) => (
                <button
                  key={value}
                  type="button"
                  role="radio"
                  aria-checked={category.field.value === value}
                  onClick={() => category.field.onChange(value)}
                  className={cn('flex h-10 items-center justify-center gap-2 rounded-lg border border-input bg-field text-sm font-medium transition-colors hover:border-ring/50', category.field.value === value && 'border-highlight bg-accent text-highlight ring-1 ring-highlight')}
                >
                  <CategoryIcon category={value} /> {CATEGORY_LABELS[value]}
                </button>
              ))}
            </div>
          </div>
          <TextField label="Brand" placeholder="e.g. manufacturer" {...register('brand')} error={errors.brand?.message} />
          <TextField label="Model" {...register('model')} error={errors.model?.message} />
          <TextField label="Variant" {...register('variant')} error={errors.variant?.message} />
          <TextField label="Manufacturing year" inputMode="numeric" placeholder="YYYY" {...register('manufacturingYear')} error={errors.manufacturingYear?.message} />
          <SelectField control={control} name="fuelType" label="Fuel type" options={toOptions(FUEL_LABELS)} optional />
        </FormSection>

        <FormSection icon={Gauge} title="Technical details" description="All optional.">
          <TextField label="Chassis number" autoCapitalize="characters" {...register('chassisNumber')} error={errors.chassisNumber?.message} />
          <TextField label="Engine number" autoCapitalize="characters" {...register('engineNumber')} error={errors.engineNumber?.message} />
          <SelectField control={control} name="transmissionType" label="Transmission" options={toOptions(TRANSMISSION_LABELS)} optional />
        </FormSection>

        <FormSection icon={FileText} title="Additional details">
          <TextField label="Current odometer (km)" inputMode="numeric" placeholder="e.g. 24500" {...register('odometerReading')} error={errors.odometerReading?.message} />
          <TextField label="Colour" {...register('color')} error={errors.color?.message} />
          <TextField label="Registration date" type="date" {...register('registrationDate')} error={errors.registrationDate?.message} />
          <TextareaField className="sm:col-span-2" label="Notes" {...register('notes')} error={errors.notes?.message} />
        </FormSection>

        {save.isError && (
          <Alert tone="error">
            {getErrorMessage(save.error)}{' '}
            {existing && <Link to={`/vehicles/${existing.id}`} className="font-semibold underline">Open that vehicle</Link>}
          </Alert>
        )}

        <div className="flex justify-end gap-2 border-t pt-4">
          <Button type="button" variant="ghost" onClick={onCancel}>Cancel</Button>
          <Button type="submit" disabled={save.isPending}>
            {save.isPending && <Spinner />}
            {save.isPending ? 'Saving…' : vehicle ? 'Save changes' : 'Register vehicle'}
          </Button>
        </div>
      </form>

      {/* Outside the vehicle <form>, so its submit cannot bubble into it and nothing typed is lost. */}
      <Dialog open={creating} onOpenChange={setCreating}>
        <DialogContent className="max-h-[90svh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>New customer</DialogTitle>
            <DialogDescription>The vehicle details you entered are kept.</DialogDescription>
          </DialogHeader>
          <CustomerForm
            onCancel={() => setCreating(false)}
            onSaved={(saved) => {
              chooseCustomer(saved);
              setCreating(false);
            }}
            onUseExisting={(match) => {
              chooseCustomer(match);
              setCreating(false);
            }}
          />
        </DialogContent>
      </Dialog>
    </>
  );
}
