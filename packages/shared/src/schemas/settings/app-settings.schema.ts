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

export type UpdateAppSettingsDto = z.infer<typeof updateAppSettingsSchema>;

export type AppSettingsDto = {
  companyName: string | null;
  logoUrl: string | null;
  usdBolivianoRate: number;
  defaultKeyCostUsd: number;
  defaultSlotSalePriceBs: number;
  updatedAt: Date | string;
};
