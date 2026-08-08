import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { USER_ROLES } from '@ms360/shared';

import { ZodValidationPipe } from '../../../../core/pipes';
import { JwtAuthGuard } from '../../../auth/interface/guards/jwt-auth.guard';
import { RolesGuard } from '../../../auth/interface/guards/roles.guard';
import { Roles } from '../../../auth/interface/decorators/roles.decorator';
import { AdminRequestPasswordResetUseCase } from '../../../auth/application/use-cases/admin-request-password-reset.use-case';

import { CreateStaffUseCase } from '../../application/use-cases/create-staff.use-case';
import { DeactivateStaffUseCase } from '../../application/use-cases/deactivate-staff.use-case';
import { GetStaffUseCase } from '../../application/use-cases/get-staff.use-case';
import { ListStaffUseCase } from '../../application/use-cases/list-staff.use-case';
import { UpdateStaffUseCase } from '../../application/use-cases/update-staff.use-case';
import {
  createStaffSchema,
  idSchema,
  listStaffQuerySchema,
  updateStaffSchema,
  type CreateStaffDto,
  type IdDto,
  type ListStaffQueryDto,
  type UpdateStaffDto,
} from '../dto/index';
import { AdminOrBootstrapGuard } from '../guards/admin-or-bootstrap.guard';
import { StaffResponseMapper } from '../mappers/staff.response-mapper';

@Controller('staff')
export class StaffController {
  constructor(
    private readonly createStaffUseCase: CreateStaffUseCase,
    private readonly getStaffUseCase: GetStaffUseCase,
    private readonly listStaffUseCase: ListStaffUseCase,
    private readonly updateStaffUseCase: UpdateStaffUseCase,
    private readonly deactivateStaffUseCase: DeactivateStaffUseCase,
    private readonly adminRequestPasswordReset: AdminRequestPasswordResetUseCase,
  ) {}

  @Get()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(USER_ROLES.ADMIN)
  async getStaff(
    @Query(new ZodValidationPipe(listStaffQuerySchema))
    query: ListStaffQueryDto,
  ) {
    const result = await this.listStaffUseCase.execute(query);
    return {
      items: result.items.map((member) =>
        StaffResponseMapper.toResponse(member),
      ),
      total: result.total,
      page: result.page,
      pageSize: result.pageSize,
    };
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(USER_ROLES.ADMIN)
  async getStaffById(
    @Param(new ZodValidationPipe(idSchema)) params: IdDto,
  ) {
    const staff = await this.getStaffUseCase.execute(params.id);
    return StaffResponseMapper.toResponse(staff);
  }

  /**
   * Bootstrap: first staff can be created without auth when the table is empty.
   * After that, only ADMIN can create.
   */
  @Post()
  @HttpCode(HttpStatus.CREATED)
  @UseGuards(AdminOrBootstrapGuard)
  async createStaff(
    @Body(new ZodValidationPipe(createStaffSchema)) dto: CreateStaffDto,
  ) {
    const staff = await this.createStaffUseCase.execute(dto);
    return StaffResponseMapper.toResponse(staff);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(USER_ROLES.ADMIN)
  async updateStaff(
    @Param(new ZodValidationPipe(idSchema)) params: IdDto,
    @Body(new ZodValidationPipe(updateStaffSchema)) dto: UpdateStaffDto,
  ) {
    const staff = await this.updateStaffUseCase.execute(params.id, dto);
    return StaffResponseMapper.toResponse(staff);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(USER_ROLES.ADMIN)
  async deactivateStaff(
    @Param(new ZodValidationPipe(idSchema)) params: IdDto,
  ) {
    await this.deactivateStaffUseCase.execute(params.id);
  }

  @Post(':id/request-password-reset')
  @HttpCode(HttpStatus.NO_CONTENT)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(USER_ROLES.ADMIN)
  async requestPasswordReset(
    @Param(new ZodValidationPipe(idSchema)) params: IdDto,
  ) {
    await this.adminRequestPasswordReset.execute(params.id);
  }
}
