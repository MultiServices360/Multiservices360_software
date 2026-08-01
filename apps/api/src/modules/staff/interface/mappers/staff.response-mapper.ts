import type { Staff } from '../../domain/entities/staff.entity.js';

/** Public staff shape returned by HTTP endpoints (never includes password). */
export interface StaffResponse {
  id: string;
  username: string;
  whatsapp: string;
  email: string;
  name: string;
  lastName: string | null;
  role: string;
  profilePicture: string | null;
  country: string | null;
  isEmailVerified: boolean;
  isActive: boolean;
  lastLoginAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export class StaffResponseMapper {
  static toResponse(staff: Staff): StaffResponse {
    return {
      id: staff.id,
      username: staff.username,
      whatsapp: staff.whatsapp,
      email: staff.email,
      name: staff.name,
      lastName: staff.lastName,
      role: staff.role,
      profilePicture: staff.profilePicture,
      country: staff.country,
      isEmailVerified: staff.isEmailVerified,
      isActive: staff.isActive,
      lastLoginAt: staff.lastLoginAt,
      createdAt: staff.createdAt,
      updatedAt: staff.updatedAt,
    };
  }
}
