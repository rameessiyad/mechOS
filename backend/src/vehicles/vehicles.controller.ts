import { Body, Controller, Get, Param, ParseUUIDPipe, Patch, Post, Put, Query } from '@nestjs/common';
import type { AuthUser } from '../auth/auth.types.js';
import { CurrentUser } from '../common/decorators/current-user.decorator.js';
import { Roles } from '../common/decorators/roles.decorator.js';
import { SetStatusDto } from '../common/dto/set-status.dto.js';
import { RECORD_EDITORS } from '../common/roles.js';
import { VehicleQueryDto } from './dto/vehicle-query.dto.js';
import { VehicleDto } from './dto/vehicle.dto.js';
import { VehiclesService } from './vehicles.service.js';

// Authentication is enforced by the global JwtAuthGuard. Vehicles are deactivated, never deleted,
// so their history survives.
@Controller('vehicles')
export class VehiclesController {
  constructor(private readonly vehicles: VehiclesService) {}

  @Get()
  list(@CurrentUser() user: AuthUser, @Query() query: VehicleQueryDto) {
    return this.vehicles.list(user.workshopId, query);
  }

  @Get(':id')
  findOne(@CurrentUser() user: AuthUser, @Param('id', ParseUUIDPipe) id: string) {
    return this.vehicles.findOne(user.workshopId, id);
  }

  @Get(':id/service-history')
  history(@CurrentUser() user: AuthUser, @Param('id', ParseUUIDPipe) id: string) {
    return this.vehicles.history(user.workshopId, id);
  }

  @Roles(...RECORD_EDITORS)
  @Post()
  create(@CurrentUser() user: AuthUser, @Body() dto: VehicleDto) {
    return this.vehicles.create(user.workshopId, dto);
  }

  @Roles(...RECORD_EDITORS)
  @Put(':id')
  update(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: VehicleDto,
  ) {
    return this.vehicles.update(user.workshopId, id, dto);
  }

  @Roles(...RECORD_EDITORS)
  @Patch(':id/status')
  setStatus(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: SetStatusDto,
  ) {
    return this.vehicles.setStatus(user.workshopId, id, dto.isActive);
  }
}
