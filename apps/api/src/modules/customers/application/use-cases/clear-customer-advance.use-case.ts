import { Injectable } from '@nestjs/common';

import type { Customer } from '../../domain/entities/customer.entity';
import { CustomerNotFoundError } from '../../domain/errors/customer.errors';
import { CustomerRepository } from '../../domain/repositories/customer.repository';

@Injectable()
export class ClearCustomerAdvanceUseCase {
  constructor(private readonly customerRepository: CustomerRepository) {}

  async execute(id: string): Promise<Customer> {
    const existing = await this.customerRepository.findById(id);
    if (!existing) {
      throw new CustomerNotFoundError(id);
    }
    return this.customerRepository.clearAdvance(id);
  }
}
