import { Controller, Get, Query } from '@nestjs/common';
import { IsIn } from 'class-validator';
import type { AuthUser } from '../auth/auth.types.js';
import { CurrentUser } from '../common/decorators/current-user.decorator.js';
import { ADVISOR_ROLES, MECHANIC_ROLES } from '../common/staff.js';
import { PrismaService } from '../prisma/prisma.service.js';

class StaffQueryDto {
  @IsIn(['advisor', 'mechanic'])
  type: 'advisor' | 'mechanic';
}

/** Names for assignment pickers. Exposes no contact details. */
@Controller('staff')
export class StaffController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  async list(@CurrentUser() user: AuthUser, @Query() { type }: StaffQueryDto) {
    const items = await this.prisma.user.findMany({
      where: {
        workshopId: user.workshopId,
        isActive: true,
        role: { in: type === 'mechanic' ? MECHANIC_ROLES : ADVISOR_ROLES },
      },
      orderBy: { name: 'asc' },
      select: { id: true, name: true, role: true },
    });
    return { items };
  }
}
