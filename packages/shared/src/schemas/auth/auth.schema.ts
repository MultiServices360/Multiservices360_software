import { z } from "zod";
import { passwordSchema } from "../fields/password.schema";

// * Login

export const loginStaffSchema = z.object({
  username: z
    .string({ error: "El nombre de usuario es requerido" })
    .trim()
    .toLowerCase()
    .min(3, "El nombre de usuario debe tener al menos 3 caracteres")
    .max(15, "El nombre de usuario debe tener menos de 15 caracteres"),
  password: z.string({ error: "La contraseña es requerida" }),
});

// * Verify email + set password (flow B)

export const verifyEmailSchema = z.object({
  token: z.string({ error: "El token de verificación es requerido" }),
  password: passwordSchema,
});

// * Resend verification — by email (public, rate-limited at controller)

export const resendVerificationSchema = z.object({
  email: z
    .email({ error: "El correo electrónico no es válido" })
    .trim()
    .toLowerCase(),
});

// * Request password reset — el usuario solo da su email, se le envía el link

export const requestPasswordResetSchema = z.object({
  email: z
    .email({ error: "El correo electrónico no es válido" })
    .trim()
    .toLowerCase(),
});

// * Reset password — confirma con el token del email + la nueva contraseña

export const resetPasswordSchema = z.object({
  token: z.string({ error: "El token de recuperación es requerido" }),
  newPassword: passwordSchema,
});

// * Change password — el usuario YA autenticado, cambia su propia contraseña

export const changePasswordSchema = z
  .object({
    currentPassword: z.string({ error: "La contraseña actual es requerida" }),
    newPassword: passwordSchema,
  })
  .refine((data) => data.currentPassword !== data.newPassword, {
    error: "La nueva contraseña debe ser diferente a la actual",
    path: ["newPassword"],
  });

export type LoginStaffDto = z.infer<typeof loginStaffSchema>;
export type VerifyEmailDto = z.infer<typeof verifyEmailSchema>;
export type ResendVerificationDto = z.infer<typeof resendVerificationSchema>;
export type RequestPasswordResetDto = z.infer<
  typeof requestPasswordResetSchema
>;
export type ResetPasswordDto = z.infer<typeof resetPasswordSchema>;
export type ChangePasswordDto = z.infer<typeof changePasswordSchema>;
