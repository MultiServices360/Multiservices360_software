import {
  createStaffSchema,
  updateStaffSchema,
  type CreateStaffDto,
  type UpdateStaffDto,
} from '@ms360/shared';

import { apiFetch } from '../../../shared/api/client';

export type StaffMember = {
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
  lastLoginAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export async function listStaff(): Promise<StaffMember[]> {
  return apiFetch<StaffMember[]>('/staff');
}

export async function createStaff(dto: CreateStaffDto): Promise<StaffMember> {
  const parsed = createStaffSchema.parse(dto);
  return apiFetch<StaffMember>('/staff', {
    method: 'POST',
    body: JSON.stringify(parsed),
  });
}

export async function updateStaff(
  id: string,
  dto: UpdateStaffDto,
): Promise<StaffMember> {
  const parsed = updateStaffSchema.parse(dto);
  return apiFetch<StaffMember>(`/staff/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(parsed),
  });
}

export async function deactivateStaff(id: string): Promise<void> {
  await apiFetch<void>(`/staff/${id}`, { method: 'DELETE' });
}

export async function requestStaffPasswordReset(id: string): Promise<void> {
  await apiFetch<void>(`/staff/${id}/request-password-reset`, {
    method: 'POST',
  });
}
