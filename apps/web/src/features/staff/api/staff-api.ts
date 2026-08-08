import {
  createStaffSchema,
  listStaffQuerySchema,
  listStaffResponseSchema,
  updateStaffSchema,
  staffMemberResponseSchema,
  type CreateStaffDto,
  type ListStaffQueryDto,
  type ListStaffResponseDto,
  type UpdateStaffDto,
} from '@ms360/shared';

import { apiFetch } from '../../../shared/api/client';
import { parseClient } from '../../../shared/lib/zod-client';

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

function toIso(value: string | Date | null | undefined): string | null {
  if (value == null) return null;
  if (typeof value === 'string') return value;
  return value.toISOString();
}

function normalizeMember(raw: unknown): StaffMember {
  const m = parseClient(staffMemberResponseSchema, raw);
  return {
    id: m.id,
    username: m.username,
    whatsapp: m.whatsapp,
    email: m.email,
    name: m.name,
    lastName: m.lastName,
    role: m.role,
    profilePicture: m.profilePicture,
    country: m.country,
    isEmailVerified: m.isEmailVerified,
    isActive: m.isActive,
    lastLoginAt: toIso(m.lastLoginAt),
    createdAt: toIso(m.createdAt) ?? '',
    updatedAt: toIso(m.updatedAt) ?? '',
  };
}

export type ListStaffParams = Partial<ListStaffQueryDto>;

export type StaffListPage = {
  items: StaffMember[];
  total: number;
  page: number;
  pageSize: number;
};

export async function listStaff(
  params: ListStaffParams = {},
): Promise<StaffListPage> {
  const query = parseClient(listStaffQuerySchema, params);
  const search = new URLSearchParams();
  search.set('page', String(query.page));
  search.set('pageSize', String(query.pageSize));
  if (query.q) search.set('q', query.q);
  if (query.status && query.status !== 'all') search.set('status', query.status);

  const raw = await apiFetch<ListStaffResponseDto>(
    `/staff?${search.toString()}`,
  );
  const parsed = parseClient(listStaffResponseSchema, raw);
  return {
    items: parsed.items.map((item) => normalizeMember(item)),
    total: parsed.total,
    page: parsed.page,
    pageSize: parsed.pageSize,
  };
}

export async function getStaff(id: string): Promise<StaffMember> {
  const raw = await apiFetch<unknown>(`/staff/${id}`);
  return normalizeMember(raw);
}

export async function createStaff(dto: CreateStaffDto): Promise<StaffMember> {
  const parsed = parseClient(createStaffSchema, dto);
  const raw = await apiFetch<unknown>('/staff', {
    method: 'POST',
    body: JSON.stringify(parsed),
  });
  return normalizeMember(raw);
}

export async function updateStaff(
  id: string,
  dto: UpdateStaffDto,
): Promise<StaffMember> {
  const parsed = parseClient(updateStaffSchema, dto);
  const raw = await apiFetch<unknown>(`/staff/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(parsed),
  });
  return normalizeMember(raw);
}

export async function deactivateStaff(id: string): Promise<void> {
  await apiFetch<void>(`/staff/${id}`, { method: 'DELETE' });
}

export async function requestStaffPasswordReset(id: string): Promise<void> {
  await apiFetch<void>(`/staff/${id}/request-password-reset`, {
    method: 'POST',
  });
}
