import { z } from "zod";
import { userBaseSchema } from "./user-base.schema";
import { USER_ROLES, UserRoleList } from "../../constants";
import { passwordSchema } from "../fields/password.schema";

export const createStaffSchema = userBaseSchema.extend({
  password: passwordSchema,
  role: z.enum(UserRoleList).default(USER_ROLES.OPERATOR),
});

export const updateStaffSchema = userBaseSchema.partial();

export type CreateStaffDto = z.infer<typeof createStaffSchema>;
export type UpdateStaffDto = z.infer<typeof updateStaffSchema>;
