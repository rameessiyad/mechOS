import { IsIn, IsOptional } from 'class-validator';
import type { RevenueRange } from '../dashboard.types.js';

const RANGES: RevenueRange[] = ['daily', 'weekly', 'monthly'];

export class RevenueQueryDto {
  @IsOptional()
  @IsIn(RANGES)
  range: RevenueRange = 'daily';
}
