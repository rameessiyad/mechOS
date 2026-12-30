import { Armchair, ClipboardCheck, Gauge, MessageSquareText, NotebookPen, UserRound, Wrench } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link } from 'react-router';
import { ConfirmDialog, type Confirmation } from '@/components/feedback/ConfirmDialog';
import { Alert, Spinner } from '@/components/feedback/States';
import { TextareaField } from '@/components/forms/TextareaField';
import { TextField } from '@/components/forms/TextField';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { PickedCustomer } from '@/features/customers/CustomerPicker';
import { formatOdometer } from '@/features/vehicles/types';
import { ApiError, getErrorMessage } from '@/lib/api-client';
import { toast } from '@/lib/toast';
import { AccessoriesEditor } from './AccessoriesEditor';
import { useCheckIn } from './api';
import { complaintPayload, ComplaintsEditor } from './ComplaintsEditor';
import { CustomerVehicleSelect, type PickedVehicle } from './CustomerVehicleSelect';
import { InspectionEditor, inspectionPayload } from './InspectionEditor';
import { AdvisorSelect, DeliveryInput, FuelGauge, fromLocalInput } from './JobFields';
import { MechanicPicker } from './MechanicPicker';
import type { Accessory, Complaint, FuelLevel, InspectionEntry, JobCard } from './types';

interface Props {
  appointmentId?: string;
  initialCustomer: PickedCustomer | null;
  initialVehicle: PickedVehicle | null;
  initialComplaint?: string;
  initialAdvisorId?: string;
  onCreated: (jobCard: JobCard) => void;
  onCancel: () => void;
}

function Section({ icon: Icon, title, hint, children }: { icon: typeof Gauge; title: string; hint?: string; children: React.ReactNode }) {
  return (
    <Card className="gap-4 shadow-card">
      <CardHeader>
        <CardTitle className="flex items-center gap-3 font-display">
          <span className="grid size-8 place-items-center rounded-lg bg-accent text-highlight"><Icon className="size-4" /></span>
          <span className="grid gap-0.5">
            <h2>{title}</h2>
            {hint && <span className="font-sans text-xs font-normal text-muted-foreground">{hint}</span>}
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}

export function CheckInForm({ appointmentId, initialCustomer, initialVehicle, initialComplaint, initialAdvisorId, onCreated, onCancel }: Props) {
  const checkIn = useCheckIn();
  const [customer, setCustomer] = useState(initialCustomer);
  const [vehicle, setVehicle] = useState(initialVehicle);
  const [odometer, setOdometer] = useState('');
  const [fuelLevel, setFuelLevel] = useState<FuelLevel | null>(null);
  const [delivery, setDelivery] = useState('');
  const [advisorId, setAdvisorId] = useState(initialAdvisorId ?? '');
  const [condition, setCondition] = useState('');
  const [complaints, setComplaints] = useState<Complaint[]>([{ description: initialComplaint?.slice(0, 500) ?? '', notes: '' }]);
  const [inspections, setInspections] = useState<InspectionEntry[]>([]);
  const [inspectionNotes, setInspectionNotes] = useState('');
  const [accessories, setAccessories] = useState<Accessory[]>([]);
  const [mechanicIds, setMechanicIds] = useState<string[]>([]);
  const [customerNotes, setCustomerNotes] = useState('');
  const [internalNotes, setInternalNotes] = useState('');
  const [errors, setErrors] = useState<{ vehicle?: string; odometer?: string }>({});
  const [confirmation, setConfirmation] = useState<Confirmation | null>(null);

  const existingJob =
    checkIn.error instanceof ApiError ? (checkIn.error.data as { existingJobCard?: { id: string } } | undefined)?.existingJobCard : undefined;

  const send = (confirmLowerOdometer: boolean) => {
    if (!customer || !vehicle) return;
    checkIn.mutate(
      {
        appointmentId: appointmentId ?? null,
        customerId: customer.id,
        vehicleId: vehicle.id,
        odometerReading: Number(odometer),
        confirmLowerOdometer,
        fuelLevel,
        expectedDeliveryAt: fromLocalInput(delivery),
        assignedAdvisorId: advisorId || null,
        vehicleCondition: condition,
        complaints: complaintPayload(complaints),
        inspections: inspectionPayload(inspections),
        inspectionNotes,
        accessories,
        mechanicIds,
        customerNotes,
        internalNotes,
      },
      {
        onSuccess: (jobCard) => {
          toast.success(`${jobCard.jobCardNumber} created.`);
          onCreated(jobCard);
        },
        onError: (error) => {
          // The server holds the authoritative last reading, in case ours is stale.
          const previous = error instanceof ApiError ? (error.data as { previousOdometer?: number } | undefined)?.previousOdometer : undefined;
          if (previous !== undefined) confirmLower(previous);
        },
      },
    );
  };

  const confirmLower = (previous: number) =>
    setConfirmation({
      title: 'Lower odometer reading',
      description: `${formatOdometer(Number(odometer))} is below the last recorded ${formatOdometer(previous)}. Check the dashboard reading. Continuing replaces the vehicle's recorded value with the lower one.`,
      actionLabel: 'The lower reading is correct',
      destructive: true,
      onConfirm: () => send(true),
    });

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const next = {
      vehicle: vehicle ? undefined : 'Select the customer and vehicle being checked in',
      odometer: /^\d{1,7}$/.test(odometer) ? undefined : 'Enter the reading in whole kilometres',
    };
    setErrors(next);
    if (next.vehicle || next.odometer) return window.scrollTo({ top: 0, behavior: 'smooth' });
    send(false);
  };

  const lastReading = vehicle?.odometerReading ?? null;

  return (
    <form noValidate className="grid gap-4" onSubmit={submit}>
      <Section icon={UserRound} title="Customer and vehicle">
        <CustomerVehicleSelect
          customer={customer}
          vehicle={vehicle}
          onChange={(nextCustomer, nextVehicle) => {
            // Checklist and accessory choices differ between cars and bikes.
            if (nextVehicle?.category !== vehicle?.category) {
              setInspections([]);
              setAccessories([]);
            }
            setCustomer(nextCustomer);
            setVehicle(nextVehicle);
            setErrors((current) => ({ ...current, vehicle: undefined }));
            checkIn.reset();
          }}
        />
        {errors.vehicle && <p className="mt-2 text-xs text-destructive">{errors.vehicle}</p>}
      </Section>

      <Section icon={Gauge} title="Arrival">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <TextField
            label="Odometer (km) *"
            inputMode="numeric"
            value={odometer}
            onChange={(event) => setOdometer(event.target.value.replace(/[,\s]/g, ''))}
            error={errors.odometer}
            hint={lastReading === null ? undefined : `Last recorded ${formatOdometer(lastReading)}`}
          />
          <FuelGauge value={fuelLevel} onChange={setFuelLevel} />
          <DeliveryInput value={delivery} onChange={setDelivery} />
          <AdvisorSelect value={advisorId} onChange={setAdvisorId} />
          <TextareaField className="sm:col-span-2 lg:col-span-4" label="Vehicle condition" placeholder="Dents, scratches and anything already damaged" maxLength={1000} value={condition} onChange={(event) => setCondition(event.target.value)} />
        </div>
      </Section>

      <Section icon={MessageSquareText} title="Complaints">
        <ComplaintsEditor value={complaints} onChange={setComplaints} />
      </Section>

      <Section icon={ClipboardCheck} title="Inspection checklist" hint="Mark what you have looked at. The rest can be completed later.">
        {vehicle ? (
          <div className="grid gap-4">
            <InspectionEditor category={vehicle.category} value={inspections} onChange={setInspections} />
            <TextareaField label="Inspection notes" maxLength={2000} value={inspectionNotes} onChange={(event) => setInspectionNotes(event.target.value)} />
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">Select a vehicle to load its checklist.</p>
        )}
      </Section>

      <Section icon={Armchair} title="Items received with the vehicle">
        {vehicle ? <AccessoriesEditor category={vehicle.category} value={accessories} onChange={setAccessories} /> : <p className="text-sm text-muted-foreground">Select a vehicle first.</p>}
      </Section>

      <Section icon={Wrench} title="Mechanics" hint="Optional. Can be assigned later.">
        <MechanicPicker value={mechanicIds} onChange={setMechanicIds} />
      </Section>

      <Section icon={NotebookPen} title="Notes">
        <div className="grid gap-4 md:grid-cols-2">
          <TextareaField label="Notes for the customer (printed)" maxLength={2000} value={customerNotes} onChange={(event) => setCustomerNotes(event.target.value)} />
          <TextareaField label="Internal workshop notes (never printed)" maxLength={2000} value={internalNotes} onChange={(event) => setInternalNotes(event.target.value)} />
        </div>
      </Section>

      {checkIn.isError && (
        <Alert tone="error">
          {getErrorMessage(checkIn.error)}{' '}
          {existingJob && <Link to={`/job-cards/${existingJob.id}`} className="font-semibold underline">Open that job card</Link>}
        </Alert>
      )}

      <div className="sticky bottom-0 z-10 -mx-1 flex justify-end gap-2 rounded-xl border bg-card/95 p-3 shadow-card backdrop-blur">
        <Button type="button" variant="ghost" onClick={onCancel}>Cancel</Button>
        <Button type="submit" disabled={checkIn.isPending}>
          {checkIn.isPending && <Spinner />}
          {checkIn.isPending ? 'Creating…' : 'Check in and create job card'}
        </Button>
      </div>
      <ConfirmDialog confirmation={confirmation} onClose={() => setConfirmation(null)} />
    </form>
  );
}
