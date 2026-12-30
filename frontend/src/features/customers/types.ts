export type CustomerType = 'INDIVIDUAL' | 'BUSINESS';

export const CUSTOMER_TYPE_LABELS: Record<CustomerType, string> = {
  INDIVIDUAL: 'Individual',
  BUSINESS: 'Business',
};

export interface CustomerListItem {
  id: string;
  customerCode: string;
  name: string;
  phone: string;
  email: string | null;
  city: string | null;
  customerType: CustomerType;
  isActive: boolean;
  createdAt: string;
  vehicleCount: number;
}

export interface Customer extends CustomerListItem {
  alternatePhone: string | null;
  address: string | null;
  state: string | null;
  pincode: string | null;
  gstNumber: string | null;
  notes: string | null;
  updatedAt: string;
}

export interface DuplicateMatch {
  id: string;
  customerCode: string;
  name: string;
  phone: string;
  email: string | null;
}

export interface CustomerActivity {
  id: string;
  title: string;
  detail: string | null;
  occurredAt: string;
}
