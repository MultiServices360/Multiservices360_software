import { Module, forwardRef } from '@nestjs/common';

import { AuthModule } from '../auth/auth.module';
import { StaffRepository } from './domain/repositories/staff.repository';
import { CreateStaffUseCase } from './application/use-cases/create-staff.use-case';
import { PrismaStaffRepository } from './infrastructure/persistence/prisma-staff.repository';
import { StaffController } from './interface/controllers/staff.controller';

@Module({
  imports: [forwardRef(() => AuthModule)],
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
