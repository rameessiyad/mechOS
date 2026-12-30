import { useCustomer } from '@/features/customers/api';
import { useVehicle } from '@/features/vehicles/api';

/** Resolves ?customerId= / ?vehicleId= links into the records a form starts with. */
export function usePrefill(customerId: string | undefined, vehicleId: string | undefined) {
  const vehicle = useVehicle(vehicleId);
  const customer = useCustomer(vehicleId ? undefined : customerId);
  return {
    // A failed lookup just leaves the form blank.
    loading: (Boolean(vehicleId) && vehicle.isLoading) || customer.isLoading,
    customer: vehicle.data?.customer ?? customer.data ?? null,
    vehicle: vehicle.data ?? null,
  };
}
