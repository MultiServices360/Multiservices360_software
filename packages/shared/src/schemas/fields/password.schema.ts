import { z } from "zod";

export const passwordSchema = z
  .string({ error: "La contraseña es requerida" })
  .min(8, "La contraseña debe tener al menos 8 caracteres")
  .refine((val) => {
    const hasNumber = /[0-9]/.test(val);
    const hasUpperCase = /[A-Z]/.test(val);
    const hasLowerCase = /[a-z]/.test(val);
    const hasSpecialChar = /[^A-Za-z0-9]/.test(val);
    return hasNumber && hasUpperCase && hasLowerCase && hasSpecialChar;
  }, "La contraseña debe tener un número, una mayúscula, una minúscula y un caracter especial");

export type Password = z.infer<typeof passwordSchema>;
