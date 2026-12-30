import { Injectable } from '@nestjs/common';

export interface ServiceRecord {
  id: string;
  jobCardNumber: string;
  servicedAt: string;
  odometerReading: number | null;
  summary: string;
  invoiceNumber: string | null;
}

/**
 * Where service history enters the vehicle screens. There are no job cards yet, so it is empty;
 * the job card module should implement both methods, filtered by workshop.
 */
@Injectable()
export class ServiceHistorySource {
  async history(
    _workshopId: string,
    _vehicleId: string,
  ): Promise<{ available: boolean; items: ServiceRecord[] }> {
    return { available: false, items: [] };
  }

  /** Latest service per vehicle, fetched in one go to avoid a query per row. */
  async lastServiceDates(_workshopId: string, _vehicleIds: string[]): Promise<Map<string, string>> {
    return new Map();
  }
}
