import { z } from "zod";
import { userBaseSchema } from "./user-base.schema";
import { USER_ROLES, UserRoleList } from "../../constants";
import { passwordSchema } from "../fields/password.schema";

// * Create staff schema
export const createStaffSchema = userBaseSchema.extend({
  password: passwordSchema.optional(),
  role: z.enum(UserRoleList).default(USER_ROLES.OPERATOR),
});

// * Update staff schema
export const updateStaffSchema = userBaseSchema.partial();

// * Id schema
export const idSchema = z.object({
  id: z.uuid(),
});

export type CreateStaffDto = z.infer<typeof createStaffSchema>;
export type UpdateStaffDto = z.infer<typeof updateStaffSchema>;
export type IdDto = z.infer<typeof idSchema>;
