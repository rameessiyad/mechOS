import type { VehicleCategory } from '../generated/prisma/enums.js';

export interface InspectionSection {
  category: string;
  label: string;
  items: string[];
}

/** Add items or sections here; stored rows are plain text, so no migration is needed. */
const TEMPLATES: Record<VehicleCategory, InspectionSection[]> = {
  CAR: [
    {
      category: 'EXTERIOR',
      label: 'Exterior',
      items: ['Body condition', 'Paint condition', 'Lights', 'Mirrors', 'Glass', 'Tyres'],
    },
    {
      category: 'INTERIOR',
      label: 'Interior',
      items: ['Seats', 'Dashboard', 'AC', 'Electrical accessories'],
    },
    {
      category: 'MECHANICAL',
      label: 'Mechanical',
      items: ['Engine', 'Brakes', 'Suspension', 'Battery', 'Steering'],
    },
  ],
  BIKE: [
    {
      category: 'EXTERIOR',
      label: 'Exterior',
      items: ['Body condition', 'Paint condition', 'Lights', 'Mirrors', 'Tyres'],
    },
    {
      category: 'INTERIOR',
      label: 'Seat and controls',
      items: ['Seat', 'Instrument cluster', 'Electrical accessories'],
    },
    {
      category: 'MECHANICAL',
      label: 'Mechanical',
      items: ['Engine', 'Brakes', 'Suspension', 'Battery', 'Steering', 'Chain and sprockets'],
    },
  ],
};

export const inspectionTemplate = (category: VehicleCategory) => TEMPLATES[category];
