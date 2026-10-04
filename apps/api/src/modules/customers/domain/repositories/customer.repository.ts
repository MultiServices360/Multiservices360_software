import type { CustomerAdvanceFilter, CustomerUsernameFilter } from '@ms360/shared';

import type {
  CustomerActiveSlot,
  CustomerPurchaseAggregate,
  CustomerPurchaseRecord,
  CustomerSummary,
} from '../entities/customer-profile';
import type { Customer } from '../entities/customer.entity';

export type ListCustomersFilter = {
  page: number;
  pageSize: number;
  q?: string;
  usernameFilter: CustomerUsernameFilter;
  advanceFilter: CustomerAdvanceFilter;
};

export type CustomersPage = {
  items: CustomerSummary[];
  total: number;
  page: number;
  pageSize: number;
};

export type CreateCustomerInput = {
  username: string;
  name: string;
  whatsapp: string;
  notes?: string;
};

export type UpdateCustomerInput = {
  username?: string;
  name?: string;
  whatsapp?: string;
  notes?: string | null;
};

export abstract class CustomerRepository {
  abstract list(filter: ListCustomersFilter): Promise<CustomersPage>;
  abstract findById(id: string): Promise<Customer | null>;
  abstract findByUsername(username: string): Promise<Customer | null>;
  abstract findByWhatsapp(whatsapp: string): Promise<Customer | null>;
  abstract create(input: CreateCustomerInput): Promise<Customer>;
  abstract update(id: string, input: UpdateCustomerInput): Promise<Customer>;
  abstract addAdvance(id: string, amount: number): Promise<Customer>;
  abstract clearAdvance(id: string): Promise<Customer>;
  abstract getPurchaseAggregate(
    customerId: string,
  ): Promise<CustomerPurchaseAggregate>;
  abstract listRecentPurchases(
    customerId: string,
    limit: number,
  ): Promise<CustomerPurchaseRecord[]>;
  abstract listActiveSlots(customerId: string): Promise<CustomerActiveSlot[]>;
}
