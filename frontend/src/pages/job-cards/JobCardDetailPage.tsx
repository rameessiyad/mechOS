import { ArrowRight, CalendarClock, ClipboardList, Gauge, Printer, RefreshCw, UserRound, Wrench } from 'lucide-react';
import { useState } from 'react';
import { Link, useParams } from 'react-router';
import { EmptyState } from '@/components/feedback/States';
import { ProfileHeader } from '@/components/profile/ProfileHeader';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { usePermissions } from '@/features/auth/permissions';
import { useJobCard } from '@/features/job-cards/api';
import { JobStatusPill } from '@/features/job-cards/JobStatusPill';
import { AccessoriesTab, ComplaintsTab, InspectionTab, MechanicsTab, NotesTab, OverviewTab } from '@/features/job-cards/JobTabs';
import { StatusDialog } from '@/features/job-cards/StatusDialog';
import { StatusHistory, StatusProgress } from '@/features/job-cards/StatusProgress';
import { isOverdue, JOB_STATUS, type JobStatus } from '@/features/job-cards/types';
import { RegistrationPlate } from '@/features/vehicles/RegistrationPlate';
import { formatOdometer, vehicleTitle } from '@/features/vehicles/types';
import { formatDateTime } from '@/lib/format';

/** The usual next step from each status, offered as the main button. */
const NEXT: Partial<Record<JobStatus, JobStatus>> = {
  OPEN: 'INSPECTION',
  INSPECTION: 'WAITING_FOR_APPROVAL',
  WAITING_FOR_APPROVAL: 'APPROVED',
  APPROVED: 'IN_PROGRESS',
  IN_PROGRESS: 'QUALITY_CHECK',
  QUALITY_CHECK: 'READY_FOR_DELIVERY',
  READY_FOR_DELIVERY: 'COMPLETED',
};

export function JobCardDetailPage() {
  const { id = '' } = useParams();
  const query = useJobCard(id);
  const { canEdit } = usePermissions();
  const [moving, setMoving] = useState<JobStatus | null>(null);

  if (!query.data) {
    return query.isError ? (
      <EmptyState icon={ClipboardList} title="Job card could not be loaded" description={query.error.message} action={<Button asChild size="sm"><Link to="/job-cards">All job cards</Link></Button>} />
    ) : (
      <div role="status" aria-label="Loading job card" className="grid gap-4"><Skeleton className="h-36" /><Skeleton className="h-24" /><Skeleton className="h-64" /></div>
    );
  }
  const job = query.data;
  const editable = canEdit && !job.isClosed;
  const next = NEXT[job.status] ?? (job.status === 'ON_HOLD' ? job.allowedTransitions[0] : undefined);
  const tabs = [
    { value: 'overview', label: 'Overview', content: <OverviewTab job={job} editable={editable} /> },
    { value: 'complaints', label: `Complaints (${job.complaints.length})`, content: <ComplaintsTab job={job} editable={editable} /> },
    { value: 'inspection', label: 'Inspection', content: <InspectionTab job={job} editable={editable} /> },
    { value: 'accessories', label: 'Accessories', content: <AccessoriesTab job={job} editable={editable} /> },
    { value: 'mechanics', label: 'Mechanics', content: <MechanicsTab job={job} editable={editable} /> },
    { value: 'notes', label: 'Notes', content: <NotesTab job={job} editable={editable} /> },
    { value: 'history', label: 'History', content: <Card className="shadow-card"><CardContent><StatusHistory history={job.statusHistory} /></CardContent></Card> },
  ];

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-4">
      <ProfileHeader
        back={{ to: '/job-cards', label: 'All job cards' }}
        avatar={<ClipboardList className="size-7" />}
        title={job.jobCardNumber}
        badges={
          <>
            <JobStatusPill status={job.status} className="px-3 py-1 text-sm" />
            <RegistrationPlate value={job.vehicle.registrationNumber} />
          </>
        }
        meta={[
          { icon: UserRound, content: `${job.customer.name}${vehicleTitle(job.vehicle) ? ` · ${vehicleTitle(job.vehicle)}` : ''}` },
          { icon: Gauge, content: formatOdometer(job.odometerReading) },
          { icon: Wrench, content: job.mechanics.map((m) => m.name).join(', ') || 'Unassigned' },
          ...(job.expectedDeliveryAt
            ? [{ icon: CalendarClock, content: <span className={isOverdue(job) ? 'font-semibold text-destructive' : undefined}>Due {formatDateTime(job.expectedDeliveryAt)}</span> }]
            : []),
        ]}
        actions={
          <>
            {editable && next && <Button onClick={() => setMoving(next)}><ArrowRight /> {job.status === 'ON_HOLD' ? 'Resume' : `Move to ${JOB_STATUS[next].label.toLowerCase()}`}</Button>}
            {editable && <Button variant="outline" onClick={() => setMoving(next ?? job.allowedTransitions[0]!)}><RefreshCw /> Change status</Button>}
            <Button asChild variant="outline"><Link to={`/job-cards/${job.id}/print`}><Printer /> Print</Link></Button>
          </>
        }
      />

      <Card className="py-4 shadow-card">
        <CardContent className="px-3"><StatusProgress job={job} /></CardContent>
      </Card>

      <p className="text-xs text-muted-foreground">
        Opened {formatDateTime(job.createdAt)}
        {job.appointment && <> from booking <Link to={`/appointments/${job.appointment.id}`} className="text-highlight hover:underline">{job.appointment.appointmentNumber}</Link></>}
        {job.completedAt && <> · Completed {formatDateTime(job.completedAt)}</>}
      </p>

      <Tabs defaultValue="overview" className="gap-4">
        <div className="overflow-x-auto pb-1">
          <TabsList>
            {tabs.map((tab) => <TabsTrigger key={tab.value} value={tab.value} className="px-3">{tab.label}</TabsTrigger>)}
          </TabsList>
        </div>
        {tabs.map((tab) => (
          // Kept mounted so unsaved edits survive a look at another tab.
          <TabsContent key={tab.value} value={tab.value} forceMount className="data-[state=inactive]:hidden">{tab.content}</TabsContent>
        ))}
      </Tabs>

      {moving && <StatusDialog job={job} initial={moving} onClose={() => setMoving(null)} />}
    </div>
  );
}
