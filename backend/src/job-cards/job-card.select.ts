import type { Prisma } from '../generated/prisma/client.js';

const person = { select: { id: true, name: true } } as const;

export const jobCardListSelect = {
  id: true,
  jobCardNumber: true,
  status: true,
  createdAt: true,
  expectedDeliveryAt: true,
  customer: { select: { id: true, name: true, phone: true } },
  vehicle: {
    select: { id: true, registrationNumber: true, category: true, brand: true, model: true },
  },
  advisor: person,
  assignments: { where: { removedAt: null }, select: { mechanic: person } },
} satisfies Prisma.JobCardSelect;

export const jobCardDetailSelect = {
  id: true,
  jobCardNumber: true,
  status: true,
  odometerReading: true,
  fuelLevel: true,
  vehicleCondition: true,
  inspectionNotes: true,
  expectedDeliveryAt: true,
  internalNotes: true,
  customerNotes: true,
  completedAt: true,
  createdAt: true,
  updatedAt: true,
  appointment: { select: { id: true, appointmentNumber: true } },
  advisor: person,
  customer: {
    select: {
      id: true,
      name: true,
      customerCode: true,
      phone: true,
      email: true,
      address: true,
      city: true,
      state: true,
      pincode: true,
      gstNumber: true,
    },
  },
  vehicle: {
    select: {
      id: true,
      registrationNumber: true,
      category: true,
      brand: true,
      model: true,
      variant: true,
      fuelType: true,
      color: true,
      odometerReading: true,
    },
  },
  complaints: {
    orderBy: { position: 'asc' },
    select: { id: true, description: true, notes: true, createdAt: true },
  },
  inspections: { select: { category: true, itemName: true, result: true, remarks: true } },
  accessories: {
    orderBy: { createdAt: 'asc' },
    select: { id: true, accessoryName: true, notes: true },
  },
  statusHistory: {
    orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
    select: {
      id: true,
      previousStatus: true,
      newStatus: true,
      remarks: true,
      createdAt: true,
      changedBy: person,
    },
  },
  assignments: {
    orderBy: { assignedAt: 'asc' },
    select: {
      id: true,
      assignedAt: true,
      removedAt: true,
      mechanic: person,
      assignedBy: person,
    },
  },
} satisfies Prisma.JobCardSelect;
