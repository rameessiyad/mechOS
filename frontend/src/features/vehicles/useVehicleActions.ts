import { useState } from 'react';
import type { Confirmation } from '@/components/feedback/ConfirmDialog';
import { getErrorMessage } from '@/lib/api-client';
import { toast } from '@/lib/toast';
import { useVehicleStatus } from './api';

interface Target {
  id: string;
  registrationNumber: string;
}

export function useVehicleActions() {
  const [confirmation, setConfirmation] = useState<Confirmation | null>(null);
  const status = useVehicleStatus();

  const setActive = ({ id, registrationNumber }: Target, isActive: boolean) =>
    status.mutate(
      { id, isActive },
      {
        onSuccess: () => toast.success(`${registrationNumber} ${isActive ? 'reactivated' : 'deactivated'}.`),
        onError: (error) => toast.error(getErrorMessage(error)),
      },
    );

  return {
    confirmation,
    close: () => setConfirmation(null),
    reactivate: (vehicle: Target) => setActive(vehicle, true),
    deactivate: (vehicle: Target) =>
      setConfirmation({
        title: `Deactivate ${vehicle.registrationNumber}?`,
        description: 'The vehicle and its history are kept, and you can reactivate it at any time.',
        actionLabel: 'Deactivate',
        onConfirm: () => setActive(vehicle, false),
      }),
  };
}
