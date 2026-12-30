import { IsIn, IsOptional } from 'class-validator';
import { PageQueryDto } from '../../common/dto/page-query.dto.js';

export const CUSTOMER_SORTS = ['createdAt', 'name', 'customerCode', 'city', 'vehicles'] as const;

export class CustomerQueryDto extends PageQueryDto {
  @IsOptional()
  @IsIn(CUSTOMER_SORTS)
  sortBy: (typeof CUSTOMER_SORTS)[number] = 'createdAt';
}
