import { Staff } from '../entities/staff.entity';

export type StaffListStatusFilter =
  | 'all'
  | 'active'
  | 'inactive'
  | 'mail_pending';

export type StaffPageQuery = {
  skip: number;
  take: number;
  q: string;
  status: StaffListStatusFilter;
};

export type StaffPageResult = {
  items: Staff[];
  total: number;
};

/**
 * Port (contract) for the Staff repository.
 *
 * This interface belongs to the domain layer and must NOT depend on any
 * concrete ORM or persistence technology. Adapters (e.g. Prisma) implement
 * this contract in the infrastructure layer.
 */
export abstract class StaffRepository {
  abstract findById(id: string): Promise<Staff | null>;
  abstract findByEmail(email: string): Promise<Staff | null>;
  abstract findByUsername(username: string): Promise<Staff | null>;
  abstract findByWhatsapp(whatsapp: string): Promise<Staff | null>;
  abstract findAll(): Promise<Staff[]>;
  abstract existsAny(): Promise<boolean>;
  abstract count(): Promise<number>;
  abstract findPage(query: StaffPageQuery): Promise<StaffPageResult>;
  abstract save(staff: Staff): Promise<void>;
  abstract update(staff: Staff): Promise<void>;
  /** Soft-deletes the staff member (sets isActive = false). */
  abstract delete(id: string): Promise<void>;
}
