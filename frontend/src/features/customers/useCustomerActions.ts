import { useState } from 'react';
import type { Confirmation } from '@/components/feedback/ConfirmDialog';
import { getErrorMessage } from '@/lib/api-client';
import { toast } from '@/lib/toast';
import { forgetCustomer, useCustomerStatus, useDeleteCustomer } from './api';
import type { CustomerListItem } from './types';

/** Deactivate, reactivate and delete, each behind the right confirmation. */
export function useCustomerActions(onDeleted?: () => void | Promise<void>) {
  const [confirmation, setConfirmation] = useState<Confirmation | null>(null);
  const status = useCustomerStatus();
  const remove = useDeleteCustomer();
  const failed = (error: unknown) => toast.error(getErrorMessage(error));

  const setActive = (customer: CustomerListItem, isActive: boolean) =>
    status.mutate(
      { id: customer.id, isActive },
      { onSuccess: () => toast.success(`${customer.name} ${isActive ? 'reactivated' : 'deactivated'}.`), onError: failed },
    );

  return {
    confirmation,
    close: () => setConfirmation(null),
    reactivate: (customer: CustomerListItem) => setActive(customer, true),
    deactivate: (customer: CustomerListItem) =>
      setConfirmation({
        title: `Deactivate ${customer.name}?`,
        description: 'Their records are kept. No new vehicles can be added until they are reactivated.',
        actionLabel: 'Deactivate',
        onConfirm: () => setActive(customer, false),
      }),
    remove: (customer: CustomerListItem) =>
      setConfirmation({
        title: `Delete ${customer.name}?`,
        description: 'This permanently removes the customer and cannot be undone.',
        actionLabel: 'Delete customer',
        destructive: true,
        onConfirm: () =>
          remove.mutate(customer.id, {
            onSuccess: async () => {
              toast.success(`${customer.name} deleted.`);
              await onDeleted?.();
              forgetCustomer(customer.id);
            },
            onError: failed,
          }),
      }),
  };
}
