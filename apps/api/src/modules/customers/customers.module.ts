import { Module } from '@nestjs/common';

import { AuthModule } from '../auth/auth.module';
import { AddCustomerAdvanceUseCase } from './application/use-cases/add-customer-advance.use-case';
import { ClearCustomerAdvanceUseCase } from './application/use-cases/clear-customer-advance.use-case';
import { CreateCustomerUseCase } from './application/use-cases/create-customer.use-case';
import { GetCustomerProfileUseCase } from './application/use-cases/get-customer-profile.use-case';
import { ListCustomersUseCase } from './application/use-cases/list-customers.use-case';
import { UpdateCustomerUseCase } from './application/use-cases/update-customer.use-case';
import { CustomerRepository } from './domain/repositories/customer.repository';
import { PrismaCustomerRepository } from './infrastructure/persistence/prisma-customer.repository';
import { CustomersController } from './interface/controllers/customers.controller';

@Module({
  imports: [AuthModule],
  controllers: [CustomersController],
  providers: [
    ListCustomersUseCase,
    GetCustomerProfileUseCase,
    CreateCustomerUseCase,
    UpdateCustomerUseCase,
    AddCustomerAdvanceUseCase,
    ClearCustomerAdvanceUseCase,
    {
      provide: CustomerRepository,
      useClass: PrismaCustomerRepository,
    },
  ],
})
export class CustomersModule {}
