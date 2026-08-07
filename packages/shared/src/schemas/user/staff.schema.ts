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

export type CreateStaffDto = z.infer<typeof createStaffSchema>;
export type UpdateStaffDto = z.infer<typeof updateStaffSchema>;
export type IdDto = z.infer<typeof idSchema>;
