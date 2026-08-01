import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
} from '@nestjs/common';

import { ZodValidationPipe } from 'src/core/pipes/index.js';
import { CreateStaffUseCase } from '../../application/use-cases/create-staff.use-case.js';
import { createStaffSchema, type CreateStaffDto } from '../dto/index.js';
import { StaffResponseMapper } from '../mappers/staff.response-mapper.js';

@Controller('staff')
export class StaffController {
  constructor(private readonly createStaffUseCase: CreateStaffUseCase) {}

  /**
   * Get all staff members
   * @returns staff members array
   */
  @Get()
  getStaff() {
    return 'Hello World';
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async createStaff(
    @Body(new ZodValidationPipe(createStaffSchema)) dto: CreateStaffDto,
  ) {
    const staff = await this.createStaffUseCase.execute(dto);
    return StaffResponseMapper.toResponse(staff);
  }
}
