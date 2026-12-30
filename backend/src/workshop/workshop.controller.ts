import { Body, Controller, Get, Put } from '@nestjs/common';
import type { AuthUser } from '../auth/auth.types.js';
import { CurrentUser } from '../common/decorators/current-user.decorator.js';
import { Roles } from '../common/decorators/roles.decorator.js';
import { WorkshopFieldsDto } from './dto/workshop-fields.dto.js';
import { WorkshopService } from './workshop.service.js';

@Controller('workshop')
export class WorkshopController {
  constructor(private readonly workshop: WorkshopService) {}

  @Get()
  find(@CurrentUser() user: AuthUser) {
    return this.workshop.findOne(user.workshopId);
  }

  @Roles('OWNER', 'ADMIN')
  @Put()
  update(@CurrentUser() user: AuthUser, @Body() dto: WorkshopFieldsDto) {
    return this.workshop.update(user.workshopId, dto);
  }
}
