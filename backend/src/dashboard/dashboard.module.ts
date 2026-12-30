import { Module } from '@nestjs/common';
import { DashboardDataSource } from './dashboard-data.source.js';
import { DashboardController } from './dashboard.controller.js';
import { DashboardService } from './dashboard.service.js';

@Module({
  controllers: [DashboardController],
  providers: [DashboardService, DashboardDataSource],
})
export class DashboardModule {}
