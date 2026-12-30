import { Module } from '@nestjs/common';
import { ServiceHistorySource } from './service-history.source.js';
import { VehiclesController } from './vehicles.controller.js';
import { VehiclesService } from './vehicles.service.js';

@Module({
  controllers: [VehiclesController],
  providers: [VehiclesService, ServiceHistorySource],
})
export class VehiclesModule {}
