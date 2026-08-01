import { Staff } from '../entities/staff.entity.js';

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
  abstract save(staff: Staff): Promise<void>;
  abstract update(staff: Staff): Promise<void>;
  /** Soft-deletes the staff member (sets isActive = false). */
  abstract delete(id: string): Promise<void>;
}
