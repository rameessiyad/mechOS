import { Body, Controller, Get, Param, ParseUUIDPipe, Patch, Post, Put, Query } from '@nestjs/common';
import type { AuthUser } from '../auth/auth.types.js';
import { CurrentUser } from '../common/decorators/current-user.decorator.js';
import { Roles } from '../common/decorators/roles.decorator.js';
import { RECORD_EDITORS } from '../common/roles.js';
import { JobCardQueryDto, TemplateQueryDto } from './dto/job-card-query.dto.js';
import {
  AccessoriesDto,
  CheckInDto,
  ComplaintsDto,
  InspectionDto,
  JobCardStatusDto,
  MechanicsDto,
  UpdateJobCardDto,
} from './dto/job-card.dto.js';
import { inspectionTemplate } from './inspection-template.js';
import { JobCardsService } from './job-cards.service.js';

type Id = string;

// Authentication is enforced by the global JwtAuthGuard. Job cards are cancelled, never deleted.
@Controller('job-cards')
export class JobCardsController {
  constructor(private readonly jobCards: JobCardsService) {}

  @Get()
  list(@CurrentUser() user: AuthUser, @Query() query: JobCardQueryDto) {
    return this.jobCards.list(user.workshopId, query);
  }

  @Get('board')
  board(@CurrentUser() user: AuthUser, @Query() query: JobCardQueryDto) {
    return this.jobCards.board(user.workshopId, query);
  }

  @Get('inspection-template')
  template(@Query() { category }: TemplateQueryDto) {
    return { sections: inspectionTemplate(category) };
  }

  @Get(':id')
  findOne(@CurrentUser() user: AuthUser, @Param('id', ParseUUIDPipe) id: Id) {
    return this.jobCards.findOne(user.workshopId, id);
  }

  @Roles(...RECORD_EDITORS)
  @Post('check-in')
  checkIn(@CurrentUser() user: AuthUser, @Body() dto: CheckInDto) {
    return this.jobCards.checkIn(user, dto);
  }

  @Roles(...RECORD_EDITORS)
  @Patch(':id')
  update(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseUUIDPipe) id: Id,
    @Body() dto: UpdateJobCardDto,
  ) {
    return this.jobCards.update(user.workshopId, id, dto);
  }

  @Roles(...RECORD_EDITORS)
  @Put(':id/complaints')
  complaints(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseUUIDPipe) id: Id,
    @Body() dto: ComplaintsDto,
  ) {
    return this.jobCards.setComplaints(user.workshopId, id, dto);
  }

  @Roles(...RECORD_EDITORS)
  @Put(':id/inspection')
  inspection(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseUUIDPipe) id: Id,
    @Body() dto: InspectionDto,
  ) {
    return this.jobCards.setInspection(user.workshopId, id, dto);
  }

  @Roles(...RECORD_EDITORS)
  @Put(':id/accessories')
  accessories(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseUUIDPipe) id: Id,
    @Body() dto: AccessoriesDto,
  ) {
    return this.jobCards.setAccessories(user.workshopId, id, dto);
  }

  @Roles(...RECORD_EDITORS)
  @Put(':id/mechanics')
  mechanics(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseUUIDPipe) id: Id,
    @Body() dto: MechanicsDto,
  ) {
    return this.jobCards.setMechanics(user, id, dto);
  }

  @Roles(...RECORD_EDITORS)
  @Patch(':id/status')
  status(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseUUIDPipe) id: Id,
    @Body() dto: JobCardStatusDto,
  ) {
    return this.jobCards.setStatus(user, id, dto);
  }
}
