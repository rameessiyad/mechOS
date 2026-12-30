import { Body, Controller, Get, Param, ParseUUIDPipe, Patch, Post, Put, Query } from '@nestjs/common';
import type { AuthUser } from '../auth/auth.types.js';
import { CurrentUser } from '../common/decorators/current-user.decorator.js';
import { Roles } from '../common/decorators/roles.decorator.js';
import { RECORD_EDITORS } from '../common/roles.js';
import { AppointmentsService } from './appointments.service.js';
import { AppointmentQueryDto, CalendarQueryDto } from './dto/appointment-query.dto.js';
import { AppointmentDto, AppointmentStatusDto } from './dto/appointment.dto.js';

// Authentication is enforced by the global JwtAuthGuard.
@Controller('appointments')
export class AppointmentsController {
  constructor(private readonly appointments: AppointmentsService) {}

  @Get()
  list(@CurrentUser() user: AuthUser, @Query() query: AppointmentQueryDto) {
    return this.appointments.list(user.workshopId, query);
  }

  @Get('calendar')
  calendar(@CurrentUser() user: AuthUser, @Query() query: CalendarQueryDto) {
    return this.appointments.calendar(user.workshopId, query);
  }

  @Get(':id')
  findOne(@CurrentUser() user: AuthUser, @Param('id', ParseUUIDPipe) id: string) {
    return this.appointments.findOne(user.workshopId, id);
  }

  @Roles(...RECORD_EDITORS)
  @Post()
  create(@CurrentUser() user: AuthUser, @Body() dto: AppointmentDto) {
    return this.appointments.create(user.workshopId, dto);
  }

  @Roles(...RECORD_EDITORS)
  @Put(':id')
  update(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: AppointmentDto,
  ) {
    return this.appointments.update(user.workshopId, id, dto);
  }

  @Roles(...RECORD_EDITORS)
  @Patch(':id/status')
  setStatus(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: AppointmentStatusDto,
  ) {
    return this.appointments.setStatus(user.workshopId, id, dto.status);
  }
}
