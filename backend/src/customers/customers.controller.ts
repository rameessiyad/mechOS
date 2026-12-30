import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import type { AuthUser } from '../auth/auth.types.js';
import { CurrentUser } from '../common/decorators/current-user.decorator.js';
import { Roles } from '../common/decorators/roles.decorator.js';
import { SetStatusDto } from '../common/dto/set-status.dto.js';
import { RECORD_DELETERS, RECORD_EDITORS } from '../common/roles.js';
import { CustomersService } from './customers.service.js';
import { CustomerQueryDto } from './dto/customer-query.dto.js';
import { CustomerDto } from './dto/customer.dto.js';

// Authentication is enforced by the global JwtAuthGuard.
@Controller('customers')
export class CustomersController {
  constructor(private readonly customers: CustomersService) {}

  @Get()
  list(@CurrentUser() user: AuthUser, @Query() query: CustomerQueryDto) {
    return this.customers.list(user.workshopId, query);
  }

  @Get(':id')
  findOne(@CurrentUser() user: AuthUser, @Param('id', ParseUUIDPipe) id: string) {
    return this.customers.findOne(user.workshopId, id);
  }

  @Get(':id/activity')
  activity(@CurrentUser() user: AuthUser, @Param('id', ParseUUIDPipe) id: string) {
    return this.customers.activity(user.workshopId, id);
  }

  @Roles(...RECORD_EDITORS)
  @Post()
  create(@CurrentUser() user: AuthUser, @Body() dto: CustomerDto) {
    return this.customers.create(user.workshopId, dto);
  }

  @Roles(...RECORD_EDITORS)
  @Put(':id')
  update(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: CustomerDto,
  ) {
    return this.customers.update(user.workshopId, id, dto);
  }

  @Roles(...RECORD_EDITORS)
  @Patch(':id/status')
  setStatus(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: SetStatusDto,
  ) {
    return this.customers.setStatus(user.workshopId, id, dto.isActive);
  }

  @Roles(...RECORD_DELETERS)
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@CurrentUser() user: AuthUser, @Param('id', ParseUUIDPipe) id: string) {
    return this.customers.remove(user.workshopId, id);
  }
}
