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

import { ZodValidationPipe } from '../../../../core/pipes';
import { JwtAuthGuard } from '../../../auth/interface/guards/jwt-auth.guard';
import { RolesGuard } from '../../../auth/interface/guards/roles.guard';
import { Roles } from '../../../auth/interface/decorators/roles.decorator';
import { AdminRequestPasswordResetUseCase } from '../../../auth/application/use-cases/admin-request-password-reset.use-case';

import { CreateStaffUseCase } from '../../application/use-cases/create-staff.use-case';
import { createStaffSchema, type CreateStaffDto } from '../dto/index';
import { StaffResponseMapper } from '../mappers/staff.response-mapper';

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
