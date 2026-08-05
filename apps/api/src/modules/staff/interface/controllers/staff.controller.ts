import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  UseGuards,
} from '@nestjs/common';
import { USER_ROLES } from '@ms360/shared';

import { ZodValidationPipe } from 'src/core/pipes/index.js';
import { JwtAuthGuard } from 'src/modules/auth/interface/guards/jwt-auth.guard.js';
import { RolesGuard } from 'src/modules/auth/interface/guards/roles.guard.js';
import { Roles } from 'src/modules/auth/interface/decorators/roles.decorator.js';
import { AdminRequestPasswordResetUseCase } from 'src/modules/auth/application/use-cases/admin-request-password-reset.use-case.js';

import { CreateStaffUseCase } from '../../application/use-cases/create-staff.use-case.js';
import { createStaffSchema, type CreateStaffDto } from '../dto/index.js';
import { StaffResponseMapper } from '../mappers/staff.response-mapper.js';

@Controller('staff')
export class StaffController {
  constructor(
    private readonly createStaffUseCase: CreateStaffUseCase,
    private readonly adminRequestPasswordReset: AdminRequestPasswordResetUseCase,
  ) {}

  @Get()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(USER_ROLES.ADMIN)
  getStaff() {
    return { message: 'Listado pendiente — usá create por ahora' };
  }

  /**
   * Bootstrap: first staff can be created without auth.
   * After that, protect with ADMIN (seed or first operator should be ADMIN).
   * TODO: switch to @UseGuards(JwtAuthGuard, RolesGuard) @Roles(ADMIN) once seeded.
   */
  @Post()
  @HttpCode(HttpStatus.CREATED)
  async createStaff(
    @Body(new ZodValidationPipe(createStaffSchema)) dto: CreateStaffDto,
  ) {
    const staff = await this.createStaffUseCase.execute(dto);
    return StaffResponseMapper.toResponse(staff);
  }

  @Post(':id/request-password-reset')
  @HttpCode(HttpStatus.NO_CONTENT)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(USER_ROLES.ADMIN)
  async requestPasswordReset(@Param('id') id: string) {
    await this.adminRequestPasswordReset.execute(id);
  }
}
