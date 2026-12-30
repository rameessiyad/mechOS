import { Type } from 'class-transformer';
import { IsIn, IsInt, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';
import { Trim } from '../validation/transforms.js';

export type SortOrder = 'asc' | 'desc';
export type StatusFilter = 'all' | 'active' | 'inactive';

/** Paging, search and direction. Modules whose `status` is not active/inactive extend this. */
export class ListQueryBaseDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100_000)
  page: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  pageSize: number = 10;

  @IsOptional()
  @Trim()
  @IsString()
  @MaxLength(100)
  search?: string;

  @IsOptional()
  @IsIn(['asc', 'desc'])
  sortOrder: SortOrder = 'desc';
}

export class PageQueryDto extends ListQueryBaseDto {
  @IsOptional()
  @IsIn(['all', 'active', 'inactive'])
  status: StatusFilter = 'all';
}

export const activeFilter = (status: StatusFilter) =>
  status === 'all' ? {} : { isActive: status === 'active' };
