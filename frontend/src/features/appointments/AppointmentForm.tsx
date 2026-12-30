import { zodResolver } from '@hookform/resolvers/zod';
import { CalendarClock, UserRound } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Alert, Spinner } from '@/components/feedback/States';
import { FormSection } from '@/components/forms/FormSection';
import { SelectField } from '@/components/forms/SelectField';
import { TextareaField } from '@/components/forms/TextareaField';
import { TextField } from '@/components/forms/TextField';
import { Button } from '@/components/ui/button';
import type { PickedCustomer } from '@/features/customers/CustomerPicker';
import { CustomerVehicleSelect, type PickedVehicle } from '@/features/job-cards/CustomerVehicleSelect';
import { useStaff } from '@/features/staff/api';
import { toOptions } from '@/features/vehicles/types';
import { getErrorMessage } from '@/lib/api-client';
import { toast } from '@/lib/toast';
import { useSaveAppointment } from './api';
import { localToday } from './AppointmentCalendar';
import { SERVICE_CATEGORY_LABELS, type Appointment } from './types';

const schema = z.object({
  appointmentDate: z.string().min(1, 'Choose a date'),
  appointmentTime: z.string().min(1, 'Choose a time'),
  serviceCategory: z.string().min(1, 'Choose a service category'),
  description: z.string().trim().max(1000),
  notes: z.string().trim().max(2000),
  assignedAdvisorId: z.string(),
});

interface Props {
  appointment?: Appointment;
  initialCustomer: PickedCustomer | null;
  initialVehicle: PickedVehicle | null;
  initialDate?: string;
  onSaved: (appointment: Appointment) => void;
  onCancel: () => void;
}

export function AppointmentForm({ appointment, initialCustomer, initialVehicle, initialDate, onSaved, onCancel }: Props) {
  const save = useSaveAppointment(appointment?.id);
  const advisors = useStaff('advisor');
  const [customer, setCustomer] = useState(initialCustomer);
  const [vehicle, setVehicle] = useState(initialVehicle);
  const [missingCustomer, setMissingCustomer] = useState(false);
  const { register, control, handleSubmit, formState } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      appointmentDate: appointment?.appointmentDate ?? initialDate ?? localToday(),
      appointmentTime: appointment?.appointmentTime ?? '10:00',
      serviceCategory: appointment?.serviceCategory ?? 'GENERAL_SERVICE',
      description: appointment?.description ?? '',
      notes: appointment?.notes ?? '',
      assignedAdvisorId: appointment?.advisor?.id ?? '',
    },
  });
  const { errors } = formState;

  const submit = handleSubmit((values) => {
    if (!customer) return setMissingCustomer(true);
    save.mutate(
      {
        ...values,
        customerId: customer.id,
        vehicleId: vehicle?.id ?? null,
        assignedAdvisorId: values.assignedAdvisorId || null,
      },
      {
        onSuccess: (saved) => {
          toast.success(appointment ? 'Appointment updated.' : `${saved.appointmentNumber} booked.`);
          onSaved(saved);
        },
      },
    );
  });

  return (
    <form noValidate className="grid gap-8" onSubmit={submit}>
      <FormSection icon={UserRound} title="Customer and vehicle">
        <div className="sm:col-span-2">
          <CustomerVehicleSelect
            customer={customer}
            vehicle={vehicle}
            vehicleOptional
            onChange={(nextCustomer, nextVehicle) => {
              setCustomer(nextCustomer);
              setVehicle(nextVehicle);
              setMissingCustomer(false);
            }}
          />
          {missingCustomer && <p className="mt-1.5 text-xs text-destructive">Select a customer</p>}
        </div>
      </FormSection>

      <FormSection icon={CalendarClock} title="Booking">
        <TextField label="Date *" type="date" min={appointment ? undefined : localToday()} {...register('appointmentDate')} error={errors.appointmentDate?.message} />
        <TextField label="Time *" type="time" {...register('appointmentTime')} error={errors.appointmentTime?.message} />
        <SelectField control={control} name="serviceCategory" label="Service category *" options={toOptions(SERVICE_CATEGORY_LABELS)} />
        <SelectField control={control} name="assignedAdvisorId" label="Service advisor" options={(advisors.data ?? []).map((a) => ({ value: a.id, label: a.name }))} optional />
        <TextareaField className="sm:col-span-2" label="Service requested" placeholder="What is the vehicle coming in for?" {...register('description')} error={errors.description?.message} />
        <TextareaField className="sm:col-span-2" label="Customer complaint and notes" {...register('notes')} error={errors.notes?.message} />
      </FormSection>

      {save.isError && <Alert tone="error">{getErrorMessage(save.error)}</Alert>}

      <div className="flex justify-end gap-2 border-t pt-4">
        <Button type="button" variant="ghost" onClick={onCancel}>Cancel</Button>
        <Button type="submit" disabled={save.isPending}>
          {save.isPending && <Spinner />}
          {save.isPending ? 'Saving…' : appointment ? 'Save changes' : 'Book appointment'}
        </Button>
      </div>
    </form>
  );
}
