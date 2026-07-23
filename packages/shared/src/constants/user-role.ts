export const USER_ROLES = {
  ADMIN: "ADMIN",
  OPERATOR: "OPERATOR",
} as const;

export type UserRole = (typeof USER_ROLES)[keyof typeof USER_ROLES];

export const UserRoleList = Object.values(USER_ROLES) as [
  UserRole,
  ...UserRole[],
];
