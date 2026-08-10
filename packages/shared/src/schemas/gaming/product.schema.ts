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

export const gamingProductResponseSchema = z.object({
  id: z.string().min(1),
  name: z.string(),
  category: z.string(),
  platform: z.string(),
  costPrice: z.number(),
  salePrice: z.number(),
  isActive: z.boolean(),
});

export type GamingProductResponseDto = z.infer<
  typeof gamingProductResponseSchema
>;
