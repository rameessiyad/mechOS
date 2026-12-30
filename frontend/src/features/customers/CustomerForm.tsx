import { zodResolver } from '@hookform/resolvers/zod';
import { Contact, MapPin, NotebookPen, TriangleAlert } from 'lucide-react';
import { useForm, useWatch } from 'react-hook-form';
import { Link } from 'react-router';
import { Alert, Spinner } from '@/components/feedback/States';
import { FormSection } from '@/components/forms/FormSection';
import { SelectField } from '@/components/forms/SelectField';
import { TextareaField } from '@/components/forms/TextareaField';
import { TextField } from '@/components/forms/TextField';
import { Button } from '@/components/ui/button';
import { ApiError, getErrorMessage } from '@/lib/api-client';
import { toast } from '@/lib/toast';
import { useSaveCustomer } from './api';
import { customerSchema, toCustomerValues } from './schema';
import { CUSTOMER_TYPE_LABELS, type Customer, type DuplicateMatch } from './types';

interface CustomerFormProps {
  customer?: Customer;
  onSaved: (customer: Customer) => void;
  onCancel: () => void;
  /** When set, a possible duplicate can be picked instead of opened (used inside dialogs). */
  onUseExisting?: (match: DuplicateMatch) => void;
}

const typeOptions = Object.entries(CUSTOMER_TYPE_LABELS).map(([value, label]) => ({ value, label }));

const findDuplicates = (error: unknown): DuplicateMatch[] =>
  error instanceof ApiError && error.status === 409
    ? ((error.data as { duplicates?: DuplicateMatch[] } | undefined)?.duplicates ?? [])
    : [];

export function CustomerForm({ customer, onSaved, onCancel, onUseExisting }: CustomerFormProps) {
  const save = useSaveCustomer(customer?.id);
  const { register, control, handleSubmit, formState } = useForm({
    resolver: zodResolver(customerSchema),
    defaultValues: toCustomerValues(customer),
  });
  const { errors } = formState;
  const type = useWatch({ control, name: 'customerType' });
  const duplicates = findDuplicates(save.error);

  const submit = (allowDuplicate: boolean) =>
    handleSubmit((values) =>
      save.mutate(
        { ...values, allowDuplicate },
        {
          onSuccess: (saved) => {
            toast.success(customer ? 'Customer updated.' : `${saved.name} added as ${saved.customerCode}.`);
            onSaved(saved);
          },
        },
      ),
    );

  return (
    <form noValidate className="grid gap-8" onSubmit={submit(false)}>
      <FormSection icon={Contact} title="Contact details">
        <SelectField control={control} name="customerType" label="Customer type" options={typeOptions} />
        <TextField label="Customer name *" placeholder={type === 'BUSINESS' ? 'Business name' : 'Full name'} autoFocus {...register('name')} error={errors.name?.message} />
        <TextField label="Phone number *" type="tel" placeholder="98470 12345" {...register('phone')} error={errors.phone?.message} />
        <TextField label="Alternate phone" type="tel" placeholder="Optional" {...register('alternatePhone')} error={errors.alternatePhone?.message} />
        <TextField label="Email" type="email" placeholder="name@example.com" {...register('email')} error={errors.email?.message} />
        {(type === 'BUSINESS' || Boolean(customer?.gstNumber)) && (
          <TextField label="GSTIN" placeholder="32ABCDE1234F1Z5" autoCapitalize="characters" {...register('gstNumber')} error={errors.gstNumber?.message} />
        )}
      </FormSection>

      <FormSection icon={MapPin} title="Address" description="All optional.">
        <TextField className="sm:col-span-2" label="Address" placeholder="House / building, street" {...register('address')} error={errors.address?.message} />
        <TextField label="City" {...register('city')} error={errors.city?.message} />
        <TextField label="State" {...register('state')} error={errors.state?.message} />
        <TextField label="PIN code" inputMode="numeric" {...register('pincode')} error={errors.pincode?.message} />
      </FormSection>

      <FormSection icon={NotebookPen} title="Notes">
        <TextareaField className="sm:col-span-2" label="Internal notes" placeholder="Preferences, reminders…" {...register('notes')} error={errors.notes?.message} />
      </FormSection>

      {duplicates.length > 0 ? (
        <div role="alert" className="grid gap-3 rounded-xl border border-warning/40 bg-warning/10 p-4">
          <p className="flex items-center gap-2 text-sm font-semibold text-warning">
            <TriangleAlert className="size-4" /> A customer with this phone number or email already exists
          </p>
          <ul className="grid gap-2">
            {duplicates.map((match) => (
              <li key={match.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border bg-card px-3 py-2 text-sm">
                <span>
                  <span className="font-medium">{match.name}</span>
                  <span className="text-muted-foreground"> · {match.customerCode} · {match.phone}</span>
                </span>
                {onUseExisting ? (
                  <Button type="button" size="sm" variant="outline" onClick={() => onUseExisting(match)}>Use this customer</Button>
                ) : (
                  <Link to={`/customers/${match.id}`} className="font-medium text-highlight hover:underline">Open profile</Link>
                )}
              </li>
            ))}
          </ul>
          <Button type="button" variant="outline" size="sm" className="justify-self-start" disabled={save.isPending} onClick={() => void submit(true)()}>
            Save anyway
          </Button>
        </div>
      ) : (
        save.isError && <Alert tone="error">{getErrorMessage(save.error)}</Alert>
      )}

      <div className="flex justify-end gap-2 border-t pt-4">
        <Button type="button" variant="ghost" onClick={onCancel}>Cancel</Button>
        <Button type="submit" disabled={save.isPending}>
          {save.isPending && <Spinner />}
          {save.isPending ? 'Saving…' : customer ? 'Save changes' : 'Add customer'}
        </Button>
      </div>
    </form>
  );
}
