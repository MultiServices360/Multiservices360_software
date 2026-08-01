import { Module } from '@nestjs/common';

import { StaffRepository } from './domain/repositories/staff.repository.js';
import { CreateStaffUseCase } from './application/use-cases/create-staff.use-case.js';
import { PrismaStaffRepository } from './infrastructure/persistence/prisma-staff.repository.js';
import { StaffController } from './interface/controllers/staff.controller.js';

@Module({
  imports: [],
  controllers: [StaffController],
  providers: [
    CreateStaffUseCase,
    {
      provide: StaffRepository,
      useClass: PrismaStaffRepository,
    },
  ],
  exports: [StaffRepository],
})
export class StaffModule {}
