import { z } from "zod";

export const createGamingProductSchema = z.object({
  name: z
    .string({ error: "El nombre del producto es requerido" })
    .trim()
    .min(2)
    .max(80),
  platform: z.string().trim().min(1).max(40).default("pgsharp"),
  costPrice: z.number().nonnegative(),
  salePrice: z.number().positive(),
});

export type CreateGamingProductDto = z.infer<typeof createGamingProductSchema>;
