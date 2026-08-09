import { z } from "zod";

export const updateAppSettingsSchema = z
  .object({
    companyName: z.string().trim().max(120).nullable().optional(),
    logoUrl: z.string().trim().max(500).nullable().optional(),
    usdBolivianoRate: z.number().nonnegative().optional(),
    defaultKeyCostUsd: z.number().positive().optional(),
    defaultSlotSalePriceBs: z.number().positive().optional(),
  })
  .refine(
    (data) =>
      data.companyName !== undefined ||
      data.logoUrl !== undefined ||
      data.usdBolivianoRate !== undefined ||
      data.defaultKeyCostUsd !== undefined ||
      data.defaultSlotSalePriceBs !== undefined,
    { message: "Indicá al menos un campo para actualizar" },
  );

export const appSettingsSchema = z.object({
  companyName: z.string().nullable(),
  logoUrl: z.string().nullable(),
  usdBolivianoRate: z.number().nonnegative(),
  defaultKeyCostUsd: z.number().positive(),
  defaultSlotSalePriceBs: z.number().positive(),
  updatedAt: z.coerce.date(),
});

export type UpdateAppSettingsDto = z.infer<typeof updateAppSettingsSchema>;
export type AppSettingsDto = z.infer<typeof appSettingsSchema>;
