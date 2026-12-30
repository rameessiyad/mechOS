import { CarFront, ClipboardCheck, Info, NotebookPen, UserRound } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { Link } from 'react-router';
import { StatusPill } from '@/components/data/StatusPill';
import { Spinner } from '@/components/feedback/States';
import { TextareaField } from '@/components/forms/TextareaField';
import { DetailCard } from '@/components/profile/DetailList';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatOdometer, FUEL_LABELS } from '@/features/vehicles/types';
import { formatDateTime } from '@/lib/format';
import { AccessoriesEditor } from './AccessoriesEditor';
import { useJobCardChange } from './api';
import { complaintPayload, ComplaintsEditor } from './ComplaintsEditor';
import { InspectionEditor, inspectionPayload } from './InspectionEditor';
import { AdvisorSelect, DeliveryInput, FuelGauge, fromLocalInput, toLocalInput } from './JobFields';
import { MechanicPicker } from './MechanicPicker';
import { FUEL_LEVEL_LABELS, INSPECTION_RESULTS, type Complaint, type JobCard } from './types';

interface TabProps {
  job: JobCard;
  editable: boolean;
}

/** A card with a save button that appears only once something has changed. */
function Panel({ title, dirty, pending, onSave, onReset, children }: { title: string; dirty?: boolean; pending?: boolean; onSave?: () => void; onReset?: () => void; children: ReactNode }) {
  return (
    <Card className="gap-4 shadow-card">
      <CardHeader className="flex min-h-9 flex-wrap items-center justify-between gap-3">
        <CardTitle className="font-display"><h2>{title}</h2></CardTitle>
        {dirty && (
          <div className="flex gap-2">
            <Button size="sm" variant="ghost" onClick={onReset} disabled={pending}>Discard</Button>
            <Button size="sm" onClick={onSave} disabled={pending}>{pending && <Spinner />} Save changes</Button>
          </div>
        )}
      </CardHeader>
      <CardContent className="grid gap-4">{children}</CardContent>
    </Card>
  );
}

/** Local edits on top of the saved value; reset whenever the saved value changes. */
function useDraft<T>(saved: T) {
  const key = JSON.stringify(saved);
  const [state, setState] = useState({ key, value: saved });
  if (state.key !== key) setState({ key, value: saved });
  return {
    value: state.value,
    set: (value: T) => setState({ key, value }),
    reset: () => setState({ key, value: saved }),
    dirty: JSON.stringify(state.value) !== key,
  };
}

export function OverviewTab({ job, editable }: TabProps) {
  const { customer, vehicle } = job;
  const change = useJobCardChange(job.id);
  const draft = useDraft({
    fuelLevel: job.fuelLevel,
    expectedDeliveryAt: toLocalInput(job.expectedDeliveryAt),
    assignedAdvisorId: job.advisor?.id ?? '',
    vehicleCondition: job.vehicleCondition ?? '',
  });
  const set = (changes: Partial<typeof draft.value>) => draft.set({ ...draft.value, ...changes });

  return (
    <div className="grid gap-4">
      <div className="grid items-start gap-4 lg:grid-cols-2">
        <DetailCard
          icon={UserRound}
          title="Customer"
          action={<Link to={`/customers/${customer.id}`} className="text-sm text-highlight hover:underline">View profile</Link>}
          details={[
            { label: 'Name', value: customer.name },
            { label: 'Phone', value: <a href={`tel:${customer.phone}`} className="hover:text-highlight">{customer.phone}</a> },
            { label: 'Email', value: customer.email, wide: true },
            { label: 'Address', value: [customer.address, customer.city, customer.state, customer.pincode].filter(Boolean).join(', '), wide: true },
          ]}
        />
        <DetailCard
          icon={CarFront}
          title="Vehicle"
          action={<Link to={`/vehicles/${vehicle.id}`} className="text-sm text-highlight hover:underline">View vehicle</Link>}
          details={[
            { label: 'Registration', value: <span className="font-mono">{vehicle.registrationNumber}</span> },
            { label: 'Brand', value: vehicle.brand },
            { label: 'Model', value: vehicle.model },
            { label: 'Variant', value: vehicle.variant },
            { label: 'Fuel type', value: vehicle.fuelType && FUEL_LABELS[vehicle.fuelType] },
            { label: 'Odometer now', value: formatOdometer(vehicle.odometerReading) },
          ]}
        />
      </div>

      {editable ? (
        <Panel
          title="At check-in"
          dirty={draft.dirty}
          pending={change.isPending}
          onReset={draft.reset}
          onSave={() => change.mutate({ method: 'PATCH', message: 'Job details saved.', body: { ...draft.value, expectedDeliveryAt: fromLocalInput(draft.value.expectedDeliveryAt), assignedAdvisorId: draft.value.assignedAdvisorId || null } })}
        >
          <p className="text-sm text-muted-foreground">Odometer at check-in: <span className="font-semibold text-foreground">{formatOdometer(job.odometerReading)}</span></p>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <FuelGauge value={draft.value.fuelLevel} onChange={(fuelLevel) => set({ fuelLevel })} />
            <DeliveryInput value={draft.value.expectedDeliveryAt} onChange={(expectedDeliveryAt) => set({ expectedDeliveryAt })} />
            <AdvisorSelect value={draft.value.assignedAdvisorId} current={job.advisor} onChange={(assignedAdvisorId) => set({ assignedAdvisorId })} />
          </div>
          <TextareaField label="Vehicle condition" maxLength={1000} value={draft.value.vehicleCondition} onChange={(event) => set({ vehicleCondition: event.target.value })} />
        </Panel>
      ) : (
        <DetailCard
          icon={Info}
          title="At check-in"
          details={[
            { label: 'Odometer', value: formatOdometer(job.odometerReading) },
            { label: 'Fuel level', value: job.fuelLevel && FUEL_LEVEL_LABELS[job.fuelLevel] },
            { label: 'Expected delivery', value: job.expectedDeliveryAt && formatDateTime(job.expectedDeliveryAt) },
            { label: 'Service advisor', value: job.advisor?.name },
            { label: 'Vehicle condition', value: job.vehicleCondition, wide: true },
          ]}
        />
      )}
    </div>
  );
}

export function ComplaintsTab({ job, editable }: TabProps) {
  const change = useJobCardChange(job.id);
  const draft = useDraft<Complaint[]>(job.complaints.map((c) => ({ id: c.id, description: c.description, notes: c.notes ?? '' })));

  return (
    <Panel title="Customer complaints" dirty={draft.dirty} pending={change.isPending} onReset={draft.reset} onSave={() => change.mutate({ path: '/complaints', method: 'PUT', body: { items: complaintPayload(draft.value) }, message: 'Complaints saved.' })}>
      {editable ? (
        <ComplaintsEditor value={draft.value} onChange={draft.set} />
      ) : job.complaints.length === 0 ? (
        <p className="text-sm text-muted-foreground">No complaints were recorded.</p>
      ) : (
        <ol className="grid gap-2">
          {job.complaints.map((complaint, index) => (
            <li key={complaint.id} className="rounded-xl border p-3 text-sm">
              <p className="font-medium">{index + 1}. {complaint.description}</p>
              {complaint.notes && <p className="mt-1 text-muted-foreground">{complaint.notes}</p>}
            </li>
          ))}
        </ol>
      )}
    </Panel>
  );
}

export function InspectionTab({ job, editable }: TabProps) {
  const change = useJobCardChange(job.id);
  const draft = useDraft({
    items: job.inspections.map((i) => ({ ...i, remarks: i.remarks ?? '' })),
    inspectionNotes: job.inspectionNotes ?? '',
  });

  if (!editable) {
    return (
      <Panel title="Inspection checklist">
        {job.inspections.length === 0 ? (
          <p className="text-sm text-muted-foreground">No checklist items were recorded.</p>
        ) : (
          <ul className="grid gap-2 md:grid-cols-2">
            {job.inspections.map((item) => (
              <li key={`${item.category}|${item.itemName}`} className="flex items-start justify-between gap-3 rounded-xl border p-3 text-sm">
                <span>
                  <span className="font-medium">{item.itemName}</span>
                  {item.remarks && <span className="block text-muted-foreground">{item.remarks}</span>}
                </span>
                {item.result && <StatusPill {...INSPECTION_RESULTS[item.result]} />}
              </li>
            ))}
          </ul>
        )}
        {job.inspectionNotes && <p className="text-sm whitespace-pre-line">{job.inspectionNotes}</p>}
      </Panel>
    );
  }

  return (
    <Panel
      title="Inspection checklist"
      dirty={draft.dirty}
      pending={change.isPending}
      onReset={draft.reset}
      onSave={() => change.mutate({ path: '/inspection', method: 'PUT', body: { items: inspectionPayload(draft.value.items), inspectionNotes: draft.value.inspectionNotes }, message: 'Inspection saved.' })}
    >
      <InspectionEditor category={job.vehicle.category} value={draft.value.items} onChange={(items) => draft.set({ ...draft.value, items })} />
      <TextareaField label="Inspection notes" maxLength={2000} value={draft.value.inspectionNotes} onChange={(event) => draft.set({ ...draft.value, inspectionNotes: event.target.value })} />
    </Panel>
  );
}

export function AccessoriesTab({ job, editable }: TabProps) {
  const change = useJobCardChange(job.id);
  const draft = useDraft(job.accessories.map((a) => ({ accessoryName: a.accessoryName, notes: a.notes ?? '' })));

  return (
    <Panel title="Items received with the vehicle" dirty={draft.dirty} pending={change.isPending} onReset={draft.reset} onSave={() => change.mutate({ path: '/accessories', method: 'PUT', body: { items: draft.value }, message: 'Accessories saved.' })}>
      {editable ? (
        <AccessoriesEditor category={job.vehicle.category} value={draft.value} onChange={draft.set} />
      ) : job.accessories.length === 0 ? (
        <p className="text-sm text-muted-foreground">Nothing was recorded.</p>
      ) : (
        <ul className="grid gap-2 sm:grid-cols-2">
          {job.accessories.map((item) => (
            <li key={item.id} className="flex items-start gap-2 rounded-xl border p-3 text-sm">
              <ClipboardCheck className="mt-0.5 size-4 text-highlight" />
              <span>
                <span className="font-medium">{item.accessoryName}</span>
                {item.notes && <span className="block text-muted-foreground">{item.notes}</span>}
              </span>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}

export function MechanicsTab({ job, editable }: TabProps) {
  const change = useJobCardChange(job.id);
  const draft = useDraft(job.mechanics.map((m) => m.id));

  return (
    <div className="grid gap-4">
      <Panel title="Assigned mechanics" dirty={draft.dirty} pending={change.isPending} onReset={draft.reset} onSave={() => change.mutate({ path: '/mechanics', method: 'PUT', body: { mechanicIds: draft.value }, message: 'Mechanics updated.' })}>
        {editable ? (
          <MechanicPicker value={draft.value} onChange={draft.set} assigned={job.mechanics} />
        ) : (
          <p className="text-sm">{job.mechanics.map((m) => m.name).join(', ') || <span className="text-muted-foreground">Unassigned</span>}</p>
        )}
      </Panel>
      {job.assignmentHistory.length > 0 && (
        <Panel title="Assignment history">
          <ul className="grid divide-y">
            {[...job.assignmentHistory].reverse().map((entry) => (
              <li key={entry.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm first:pt-0 last:pb-0">
                <span className="font-medium">{entry.mechanic.name}</span>
                <span className="text-xs text-muted-foreground">
                  Assigned {formatDateTime(entry.assignedAt)} by {entry.assignedBy.name}
                  {entry.removedAt ? ` · Removed ${formatDateTime(entry.removedAt)}` : ' · Current'}
                </span>
              </li>
            ))}
          </ul>
        </Panel>
      )}
    </div>
  );
}

export function NotesTab({ job, editable }: TabProps) {
  const change = useJobCardChange(job.id);
  const draft = useDraft({ customerNotes: job.customerNotes ?? '', internalNotes: job.internalNotes ?? '' });

  if (!editable) {
    return (
      <DetailCard icon={NotebookPen} title="Notes" details={[{ label: 'For the customer', value: job.customerNotes, wide: true }, { label: 'Internal', value: job.internalNotes, wide: true }]} />
    );
  }
  return (
    <Panel title="Notes" dirty={draft.dirty} pending={change.isPending} onReset={draft.reset} onSave={() => change.mutate({ method: 'PATCH', body: draft.value, message: 'Notes saved.' })}>
      <TextareaField label="Notes for the customer (printed)" rows={4} maxLength={2000} value={draft.value.customerNotes} onChange={(event) => draft.set({ ...draft.value, customerNotes: event.target.value })} />
      <TextareaField label="Internal workshop notes (never printed)" rows={4} maxLength={2000} value={draft.value.internalNotes} onChange={(event) => draft.set({ ...draft.value, internalNotes: event.target.value })} />
    </Panel>
  );
}
