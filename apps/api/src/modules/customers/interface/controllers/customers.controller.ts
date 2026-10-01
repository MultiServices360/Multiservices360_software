import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { USER_ROLES } from '@ms360/shared';

import { ZodValidationPipe } from '../../../../core/pipes';
import { Roles } from '../../../auth/interface/decorators/roles.decorator';
import { JwtAuthGuard } from '../../../auth/interface/guards/jwt-auth.guard';
import { RolesGuard } from '../../../auth/interface/guards/roles.guard';
import { CreateCustomerUseCase } from '../../application/use-cases/create-customer.use-case';
import { GetCustomerProfileUseCase } from '../../application/use-cases/get-customer-profile.use-case';
import { ListCustomersUseCase } from '../../application/use-cases/list-customers.use-case';
import { UpdateCustomerUseCase } from '../../application/use-cases/update-customer.use-case';
import {
  createCustomerSchema,
  listCustomersQuerySchema,
  updateCustomerSchema,
  type CreateCustomerDto,
  type ListCustomersQueryDto,
  type UpdateCustomerDto,
} from '../dto';
import { CustomerResponseMapper } from '../mappers/customer.response-mapper';

@Controller('customers')
@UseGuards(JwtAuthGuard, RolesGuard)
export class CustomersController {
  constructor(
    private readonly listCustomers: ListCustomersUseCase,
    private readonly getProfile: GetCustomerProfileUseCase,
    private readonly createCustomer: CreateCustomerUseCase,
    private readonly updateCustomer: UpdateCustomerUseCase,
  ) {}

  @Get()
  @Roles(USER_ROLES.ADMIN, USER_ROLES.OPERATOR)
  async list(
    @Query(new ZodValidationPipe(listCustomersQuerySchema))
    query: ListCustomersQueryDto,
  ) {
    const page = await this.listCustomers.execute(query);
    return CustomerResponseMapper.toPage(page);
  }

  @Get(':id')
  @Roles(USER_ROLES.ADMIN, USER_ROLES.OPERATOR)
  async profile(@Param('id') id: string) {
    const profile = await this.getProfile.execute(id);
    return CustomerResponseMapper.toProfile(profile);
  }

  @Post()
  @Roles(USER_ROLES.ADMIN, USER_ROLES.OPERATOR)
  async create(
    @Body(new ZodValidationPipe(createCustomerSchema)) dto: CreateCustomerDto,
  ) {
    const customer = await this.createCustomer.execute(dto);
    return CustomerResponseMapper.toListItem(customer, 0);
  }

  @Patch(':id')
  @Roles(USER_ROLES.ADMIN, USER_ROLES.OPERATOR)
  async update(
    @Param('id') id: string,
    @Body(new ZodValidationPipe(updateCustomerSchema)) dto: UpdateCustomerDto,
  ) {
    await this.updateCustomer.execute(id, dto);
    const profile = await this.getProfile.execute(id);
    return CustomerResponseMapper.toProfile(profile);
  }
}
