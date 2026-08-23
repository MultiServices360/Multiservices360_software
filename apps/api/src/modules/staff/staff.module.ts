// * Nest core
import { Module, forwardRef } from '@nestjs/common';

// * local modules
import { AuthModule } from '../auth/auth.module';
import { StaffRepository } from './domain/repositories/staff.repository';
import { CreateStaffUseCase } from './application/use-cases/create-staff.use-case';
import { DeactivateStaffUseCase } from './application/use-cases/deactivate-staff.use-case';
import { GetStaffUseCase } from './application/use-cases/get-staff.use-case';
import { ListStaffUseCase } from './application/use-cases/list-staff.use-case';
import { UpdateStaffUseCase } from './application/use-cases/update-staff.use-case';
import { PrismaStaffRepository } from './infrastructure/persistence/prisma-staff.repository';
import { StaffController } from './interface/controllers/staff.controller';
import { AdminOrBootstrapGuard } from './interface/guards/admin-or-bootstrap.guard';

@Module({
  imports: [forwardRef(() => AuthModule)],
  controllers: [StaffController],
  providers: [
    CreateStaffUseCase,
    GetStaffUseCase,
    ListStaffUseCase,
    UpdateStaffUseCase,
    DeactivateStaffUseCase,
    AdminOrBootstrapGuard,
    {
      provide: StaffRepository,
      useClass: PrismaStaffRepository,
    },
  ],
  exports: [StaffRepository],
})
export class StaffModule {}
