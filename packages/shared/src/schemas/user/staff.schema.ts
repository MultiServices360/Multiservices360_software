import { z } from "zod";
import { userBaseSchema } from "./user-base.schema";
import { USER_ROLES, UserRoleList } from "../../constants";
import { passwordSchema } from "../fields/password.schema";

// * Create staff schema
export const createStaffSchema = userBaseSchema.extend({
  password: passwordSchema.optional(),
  role: z.enum(UserRoleList).default(USER_ROLES.OPERATOR),
});

// * Update staff schema (role editable by admin; password never via this path)
export const updateStaffSchema = userBaseSchema.partial().extend({
  role: z.enum(UserRoleList).optional(),
});

// * Id schema
export const idSchema = z.object({
  id: z.uuid(),
});

export const STAFF_LIST_STATUSES = [
  "all",
  "active",
  "inactive",
  "mail_pending",
] as const;

export type StaffListStatus = (typeof STAFF_LIST_STATUSES)[number];

export const listStaffQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(12),
  q: z.string().trim().optional().default(""),
  status: z.enum(STAFF_LIST_STATUSES).default("all"),
});

export const staffMemberResponseSchema = z.object({
  id: z.uuid(),
  username: z.string(),
  whatsapp: z.string(),
  email: z.string(),
  name: z.string(),
  lastName: z.string().nullable(),
  role: z.string(),
  profilePicture: z.string().nullable(),
  country: z.string().nullable(),
  isEmailVerified: z.boolean(),
  isActive: z.boolean(),
  lastLoginAt: z.union([z.string(), z.date()]).nullable(),
  createdAt: z.union([z.string(), z.date()]),
  updatedAt: z.union([z.string(), z.date()]),
});

export const listStaffResponseSchema = z.object({
  items: z.array(staffMemberResponseSchema),
  total: z.number().int().nonnegative(),
  page: z.number().int().min(1),
  pageSize: z.number().int().min(1),
});

export type CreateStaffDto = z.infer<typeof createStaffSchema>;
export type UpdateStaffDto = z.infer<typeof updateStaffSchema>;
export type IdDto = z.infer<typeof idSchema>;
export type ListStaffQueryDto = z.infer<typeof listStaffQuerySchema>;
export type ListStaffResponseDto = z.infer<typeof listStaffResponseSchema>;
export type StaffMemberResponseDto = z.infer<typeof staffMemberResponseSchema>;
