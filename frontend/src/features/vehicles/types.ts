export const CATEGORY_LABELS = { CAR: 'Car', BIKE: 'Bike' } as const;

export const FUEL_LABELS = {
  PETROL: 'Petrol',
  DIESEL: 'Diesel',
  CNG: 'CNG',
  LPG: 'LPG',
  ELECTRIC: 'Electric',
  HYBRID: 'Hybrid',
  OTHER: 'Other',
} as const;

export const TRANSMISSION_LABELS = {
  MANUAL: 'Manual',
  AUTOMATIC: 'Automatic',
  AMT: 'AMT',
  CVT: 'CVT',
  DCT: 'DCT',
  OTHER: 'Other',
} as const;

export type VehicleCategory = keyof typeof CATEGORY_LABELS;
export type FuelType = keyof typeof FUEL_LABELS;
export type TransmissionType = keyof typeof TRANSMISSION_LABELS;

export const toOptions = (labels: Record<string, string>) =>
  Object.entries(labels).map(([value, label]) => ({ value, label }));

interface VehicleBase {
  id: string;
  registrationNumber: string;
  category: VehicleCategory;
  brand: string | null;
  model: string | null;
  fuelType: FuelType | null;
  odometerReading: number | null;
  /** YYYY-MM-DD */
  registrationDate: string | null;
  isActive: boolean;
  createdAt: string;
}

export interface VehicleListItem extends VehicleBase {
  lastServiceDate: string | null;
  customer: { id: string; name: string; customerCode: string };
}

export interface Vehicle extends VehicleBase {
  variant: string | null;
  manufacturingYear: number | null;
  chassisNumber: string | null;
  engineNumber: string | null;
  transmissionType: TransmissionType | null;
  color: string | null;
  notes: string | null;
  updatedAt: string;
  customer: {
    id: string;
    name: string;
    customerCode: string;
    phone: string;
    email: string | null;
    address: string | null;
    city: string | null;
    state: string | null;
    pincode: string | null;
    isActive: boolean;
  };
}

export interface ServiceRecord {
  id: string;
  jobCardNumber: string;
  servicedAt: string;
  odometerReading: number | null;
  summary: string;
  invoiceNumber: string | null;
}

export const vehicleTitle = ({ brand, model }: { brand: string | null; model: string | null }) =>
  [brand, model].filter(Boolean).join(' ');

export const formatOdometer = (km: number | null) => (km === null ? null : `${km.toLocaleString('en-IN')} km`);
