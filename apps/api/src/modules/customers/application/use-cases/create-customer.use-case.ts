import { Injectable } from '@nestjs/common';
import type { CreateCustomerDto } from '@ms360/shared';

import type { Customer } from '../../domain/entities/customer.entity';
import {
  CustomerUsernameTakenError,
  CustomerWhatsappTakenError,
} from '../../domain/errors/customer.errors';
import {
  CustomerRepository,
  type CreateCustomerInput,
} from '../../domain/repositories/customer.repository';

@Injectable()
export class CreateCustomerUseCase {
  constructor(private readonly customerRepository: CustomerRepository) {}

  async execute(dto: CreateCustomerDto): Promise<Customer> {
    const [usernameOwner, whatsappOwner] = await Promise.all([
      this.customerRepository.findByUsername(dto.username),
      this.customerRepository.findByWhatsapp(dto.whatsapp),
    ]);
    if (usernameOwner) {
      throw new CustomerUsernameTakenError(dto.username);
    }
    if (whatsappOwner) {
      throw new CustomerWhatsappTakenError(whatsappOwner.displayLabel);
    }

    const input: CreateCustomerInput = {
      username: dto.username,
      name: dto.name,
      whatsapp: dto.whatsapp,
    };
    if (dto.notes) input.notes = dto.notes;
    return this.customerRepository.create(input);
  }
}
