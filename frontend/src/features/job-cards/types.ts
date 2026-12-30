import type { Tone } from '@/components/data/StatusPill';
import type { FuelType, VehicleCategory } from '@/features/vehicles/types';

/** Listed in workflow order. */
export const JOB_STATUS = {
  OPEN: { label: 'Open', tone: 'info' },
  INSPECTION: { label: 'Inspection', tone: 'active' },
  WAITING_FOR_APPROVAL: { label: 'Waiting for approval', tone: 'warning' },
  APPROVED: { label: 'Approved', tone: 'info' },
  IN_PROGRESS: { label: 'In progress', tone: 'active' },
  ON_HOLD: { label: 'On hold', tone: 'warning' },
  QUALITY_CHECK: { label: 'Quality check', tone: 'active' },
  READY_FOR_DELIVERY: { label: 'Ready for delivery', tone: 'success' },
  COMPLETED: { label: 'Completed', tone: 'success' },
  CANCELLED: { label: 'Cancelled', tone: 'danger' },
} as const satisfies Record<string, { label: string; tone: Tone }>;

export const FUEL_LEVEL_LABELS = {
  EMPTY: 'Empty',
  QUARTER: '¼',
  HALF: '½',
  THREE_QUARTERS: '¾',
  FULL: 'Full',
} as const;

export const INSPECTION_RESULTS = {
  GOOD: { label: 'Good', tone: 'success' },
  NEEDS_ATTENTION: { label: 'Needs attention', tone: 'warning' },
  NOT_APPLICABLE: { label: 'Not applicable', tone: 'neutral' },
} as const satisfies Record<string, { label: string; tone: Tone }>;

export const ACCESSORY_PRESETS: Record<VehicleCategory, string[]> = {
  CAR: ['Spare wheel', 'Jack', 'Tool kit', 'Documents', 'Keys'],
  BIKE: ['Keys', 'Documents', 'Tool kit', 'Helmet'],
};

export type JobStatus = keyof typeof JOB_STATUS;
export type FuelLevel = keyof typeof FUEL_LEVEL_LABELS;
export type InspectionResult = keyof typeof INSPECTION_RESULTS;

type Person = { id: string; name: string };

export interface Complaint {
  id?: string;
  description: string;
  notes: string;
}

export interface InspectionEntry {
  category: string;
  itemName: string;
  result: InspectionResult | null;
  remarks: string;
}

export interface Accessory {
  accessoryName: string;
  notes: string;
}

export interface InspectionSection {
  category: string;
  label: string;
  items: string[];
}

export interface JobCardListItem {
  id: string;
  jobCardNumber: string;
  status: JobStatus;
  createdAt: string;
  expectedDeliveryAt: string | null;
  customer: { id: string; name: string; phone: string };
  vehicle: { id: string; registrationNumber: string; category: VehicleCategory; brand: string | null; model: string | null };
  advisor: Person | null;
  mechanics: Person[];
}

export interface JobCard {
  id: string;
  jobCardNumber: string;
  status: JobStatus;
  isClosed: boolean;
  allowedTransitions: JobStatus[];
  odometerReading: number;
  fuelLevel: FuelLevel | null;
  vehicleCondition: string | null;
  inspectionNotes: string | null;
  expectedDeliveryAt: string | null;
  internalNotes: string | null;
  customerNotes: string | null;
  completedAt: string | null;
  createdAt: string;
  appointment: { id: string; appointmentNumber: string } | null;
  advisor: Person | null;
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
    gstNumber: string | null;
  };
  vehicle: {
    id: string;
    registrationNumber: string;
    category: VehicleCategory;
    brand: string | null;
    model: string | null;
    variant: string | null;
    fuelType: FuelType | null;
    color: string | null;
    odometerReading: number | null;
  };
  complaints: { id: string; description: string; notes: string | null }[];
  inspections: { category: string; itemName: string; result: InspectionResult | null; remarks: string | null }[];
  accessories: { id: string; accessoryName: string; notes: string | null }[];
  statusHistory: {
    id: string;
    previousStatus: JobStatus | null;
    newStatus: JobStatus;
    remarks: string | null;
    createdAt: string;
    changedBy: Person;
  }[];
  mechanics: Person[];
  assignmentHistory: { id: string; assignedAt: string; removedAt: string | null; mechanic: Person; assignedBy: Person }[];
}

export const isOverdue = (job: { status: JobStatus; expectedDeliveryAt: string | null }) =>
  job.status !== 'COMPLETED' &&
  job.status !== 'CANCELLED' &&
  job.status !== 'READY_FOR_DELIVERY' &&
  job.expectedDeliveryAt !== null &&
  new Date(job.expectedDeliveryAt).getTime() < Date.now();
