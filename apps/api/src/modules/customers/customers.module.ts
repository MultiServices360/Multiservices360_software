import { Module } from '@nestjs/common';

import { AuthModule } from '../auth/auth.module';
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
    {
      provide: CustomerRepository,
      useClass: PrismaCustomerRepository,
    },
  ],
})
export class CustomersModule {}
