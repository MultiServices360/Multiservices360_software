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
import { AddCustomerAdvanceUseCase } from '../../application/use-cases/add-customer-advance.use-case';
import { ClearCustomerAdvanceUseCase } from '../../application/use-cases/clear-customer-advance.use-case';
import { CreateCustomerUseCase } from '../../application/use-cases/create-customer.use-case';
import { GetCustomerProfileUseCase } from '../../application/use-cases/get-customer-profile.use-case';
import { ListCustomersUseCase } from '../../application/use-cases/list-customers.use-case';
import { UpdateCustomerUseCase } from '../../application/use-cases/update-customer.use-case';
import {
  addCustomerAdvanceSchema,
  createCustomerSchema,
  customerProfileQuerySchema,
  listCustomersQuerySchema,
  updateCustomerSchema,
  type AddCustomerAdvanceDto,
  type CreateCustomerDto,
  type CustomerProfileQueryDto,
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
    private readonly addAdvance: AddCustomerAdvanceUseCase,
    private readonly clearAdvance: ClearCustomerAdvanceUseCase,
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
  async profile(
    @Param('id') id: string,
    @Query(new ZodValidationPipe(customerProfileQuerySchema))
    query: CustomerProfileQueryDto,
  ) {
    const profile = await this.getProfile.execute(id, query);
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

  @Post(':id/advance')
  @Roles(USER_ROLES.ADMIN, USER_ROLES.OPERATOR)
  async registerAdvance(
    @Param('id') id: string,
    @Body(new ZodValidationPipe(addCustomerAdvanceSchema))
    dto: AddCustomerAdvanceDto,
  ) {
    await this.addAdvance.execute(id, dto);
    const profile = await this.getProfile.execute(id);
    return CustomerResponseMapper.toProfile(profile);
  }

  @Post(':id/advance/clear')
  @Roles(USER_ROLES.ADMIN, USER_ROLES.OPERATOR)
  async clearCustomerAdvance(@Param('id') id: string) {
    await this.clearAdvance.execute(id);
    const profile = await this.getProfile.execute(id);
    return CustomerResponseMapper.toProfile(profile);
  }
}
