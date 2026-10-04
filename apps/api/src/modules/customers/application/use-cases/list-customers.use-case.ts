import { Injectable } from '@nestjs/common';
import type { ListCustomersQueryDto } from '@ms360/shared';

import {
  CustomerRepository,
  type CustomersPage,
  type ListCustomersFilter,
} from '../../domain/repositories/customer.repository';

@Injectable()
export class ListCustomersUseCase {
  constructor(private readonly customerRepository: CustomerRepository) {}

  execute(query: ListCustomersQueryDto): Promise<CustomersPage> {
    const filter: ListCustomersFilter = {
      page: query.page,
      pageSize: query.pageSize,
      usernameFilter: query.usernameFilter,
      advanceFilter: query.advanceFilter,
    };
    const q = query.q?.trim();
    if (q) filter.q = q;
    return this.customerRepository.list(filter);
  }
}
