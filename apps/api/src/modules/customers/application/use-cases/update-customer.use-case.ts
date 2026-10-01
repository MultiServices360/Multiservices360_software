import { Injectable } from '@nestjs/common';
import type { UpdateCustomerDto } from '@ms360/shared';

import type { Customer } from '../../domain/entities/customer.entity';
import {
  CustomerNotFoundError,
  CustomerUsernameTakenError,
  CustomerWhatsappTakenError,
} from '../../domain/errors/customer.errors';
import {
  CustomerRepository,
  type UpdateCustomerInput,
} from '../../domain/repositories/customer.repository';

@Injectable()
export class UpdateCustomerUseCase {
  constructor(private readonly customerRepository: CustomerRepository) {}

  async execute(id: string, dto: UpdateCustomerDto): Promise<Customer> {
    const existing = await this.customerRepository.findById(id);
    if (!existing) {
      throw new CustomerNotFoundError(id);
    }

    const input: UpdateCustomerInput = {};

    if (dto.username !== undefined && dto.username !== existing.username) {
      const owner = await this.customerRepository.findByUsername(dto.username);
      if (owner && owner.id !== id) {
        throw new CustomerUsernameTakenError(dto.username);
      }
      input.username = dto.username;
    }

    if (dto.whatsapp !== undefined && dto.whatsapp !== existing.whatsapp) {
      const owner = await this.customerRepository.findByWhatsapp(dto.whatsapp);
      if (owner && owner.id !== id) {
        throw new CustomerWhatsappTakenError(owner.displayLabel);
      }
      input.whatsapp = dto.whatsapp;
    }

    if (dto.name !== undefined) input.name = dto.name;
    if (dto.notes !== undefined) {
      input.notes = dto.notes === '' ? null : dto.notes;
    }

    if (Object.keys(input).length === 0) {
      return existing;
    }
    return this.customerRepository.update(id, input);
  }
}
