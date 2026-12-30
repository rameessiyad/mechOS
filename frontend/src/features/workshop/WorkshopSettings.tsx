import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Alert, ErrorState, Spinner } from '@/components/feedback/States';
import { WorkshopFields } from '@/components/forms/WorkshopFields';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useCurrentUser } from '@/features/auth/session';
import { getErrorMessage } from '@/lib/api-client';
import { formatDateTime } from '@/lib/format';
import { workshopSchema } from '@/lib/validation';
import { useUpdateWorkshop, useWorkshop, type Workshop } from './api';

const toValues = ({ name, phone, email, address, city, state, pincode, gstNumber }: Workshop) => ({
  name, phone, email, address, city, state, pincode, gstNumber: gstNumber ?? '',
});

function WorkshopForm({ workshop }: { workshop: Workshop }) {
  const canEdit = ['OWNER', 'ADMIN'].includes(useCurrentUser().role);
  const update = useUpdateWorkshop();
  const { register, handleSubmit, reset, formState } = useForm({
    resolver: zodResolver(workshopSchema),
    defaultValues: toValues(workshop),
  });

  return (
    <form
      noValidate
      className="grid gap-5"
      onSubmit={handleSubmit((values) => update.mutate(values, { onSuccess: (saved) => reset(toValues(saved)) }))}
    >
      {update.isError && <Alert tone="error">{getErrorMessage(update.error)}</Alert>}
      {update.isSuccess && !formState.isDirty && <Alert tone="success">Workshop profile saved.</Alert>}
      {!canEdit && <p className="text-sm text-muted-foreground">Only an owner or administrator can change these details.</p>}
      <fieldset disabled={!canEdit || update.isPending}>
        <WorkshopFields field={(name) => register(name)} errors={formState.errors} />
      </fieldset>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-muted-foreground">Last updated {formatDateTime(workshop.updatedAt)}</p>
        {canEdit && (
          <div className="ml-auto flex gap-2">
            <Button type="button" variant="ghost" disabled={!formState.isDirty || update.isPending} onClick={() => reset()}>
              Discard
            </Button>
            <Button type="submit" disabled={!formState.isDirty || update.isPending}>
              {update.isPending && <Spinner />}
              {update.isPending ? 'Saving…' : 'Save changes'}
            </Button>
          </div>
        )}
      </div>
    </form>
  );
}

export function WorkshopSettings() {
  const workshop = useWorkshop();

  return (
    <Card className="shadow-card">
      <CardHeader>
        <CardTitle>Workshop profile</CardTitle>
        <CardDescription>Basic business information.</CardDescription>
      </CardHeader>
      <CardContent>
        {workshop.data ? (
          <WorkshopForm workshop={workshop.data} />
        ) : workshop.isError ? (
          <ErrorState error={workshop.error} onRetry={() => void workshop.refetch()} />
        ) : (
          <div role="status" aria-label="Loading workshop" className="grid gap-4 sm:grid-cols-2">
            {Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className="h-16" />)}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
