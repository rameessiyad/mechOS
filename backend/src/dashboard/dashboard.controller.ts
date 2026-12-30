import { Controller, Get, Query } from '@nestjs/common';
import type { AuthUser } from '../auth/auth.types.js';
import { CurrentUser } from '../common/decorators/current-user.decorator.js';
import { DashboardService } from './dashboard.service.js';
import { ListQueryDto } from './dto/list-query.dto.js';
import { RevenueQueryDto } from './dto/revenue-query.dto.js';

// Authentication is enforced by the global JwtAuthGuard; the workshop always comes from the user.
@Controller('dashboard')
export class DashboardController {
  constructor(private readonly dashboard: DashboardService) {}

  @Get('summary')
  summary(@CurrentUser() user: AuthUser) {
    return this.dashboard.summary(user.workshopId);
  }

  @Get('revenue')
  revenue(@CurrentUser() user: AuthUser, @Query() query: RevenueQueryDto) {
    return this.dashboard.revenue(user.workshopId, query.range);
  }

  @Get('activity')
  activity(@CurrentUser() user: AuthUser, @Query() query: ListQueryDto) {
    return this.dashboard.activity(user.workshopId, query.limit);
  }

  @Get('upcoming-appointments')
  upcomingAppointments(@CurrentUser() user: AuthUser, @Query() query: ListQueryDto) {
    return this.dashboard.upcomingAppointments(user.workshopId, query.limit);
  }

  @Get('recent-job-cards')
  recentJobCards(@CurrentUser() user: AuthUser, @Query() query: ListQueryDto) {
    return this.dashboard.recentJobCards(user.workshopId, query.limit);
  }
}
