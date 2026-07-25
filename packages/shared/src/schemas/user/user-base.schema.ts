import { z } from "zod";
import { whatsappSchema } from "../fields/whatsapp.schema";

export const userBaseSchema = z.object({
  username: z
    .string({ error: "El nombre de usuario es requerido" })
    .trim()
    .toLowerCase()
    .min(3, "El nombre de usuario debe tener al menos 3 caracteres")
    .max(20, "El nombre de usuario debe tener menos de 20 caracteres"),
  profilePicture: z.string().optional(),
  whatsapp: whatsappSchema,
  email: z
    .email({ error: "El correo electrónico no es válido" })
    .trim()
    .toLowerCase(),
  name: z
    .string({ error: "El nombre es requerido" })
    .min(3, "El nombre debe tener al menos 3 caracteres")
    .max(20, "El nombre debe tener menos de 20 caracteres"),
  lastName: z
    .string({ error: "El apellido es requerido" })
    .min(3, "El apellido debe tener al menos 3 caracteres")
    .max(20, "El apellido debe tener menos de 20 caracteres")
    .optional(),
  country: z.string({ error: "El país es requerido" }).trim().toLowerCase(),
  isActive: z.boolean().default(true),
});
