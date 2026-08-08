import { z } from "zod";
import {
  GAMING_BILLING_CYCLES,
  GamingBillingCycleList,
} from "../../constants/gaming";
import { whatsappSchema } from "../fields/whatsapp.schema";

const pgsharpKeySchema = z
  .string({ error: "La key de PGSharp es requerida" })
  .trim()
  .min(1)
  .max(500);

/** Historical KEY cost snapshot (Bs required; USD + rate optional). */
const keyCostFields = {
  costUsd: z.number().positive().optional(),
  exchangeRateBs: z.number().positive().optional(),
  costPrice: z.number().nonnegative({
    error: "Indicá el costo de la KEY en Bs",
  }),
};

const billingCycleSchema = z
  .enum(GamingBillingCycleList)
  .default(GAMING_BILLING_CYCLES.MONTHLY);

export const createGamingAccountSchema = z
  .object({
    pgsharpKey: pgsharpKeySchema,
    /** @deprecated Prefer omitting — server sets accountId = pgsharpKey */
    accountId: z.string().trim().min(1).max(80).optional(),
    platform: z.string().trim().min(1).max(40).default("pgsharp"),
    groupLabel: z.string().trim().max(80).optional(),
    billingCycle: billingCycleSchema,
    email: z
      .email({ error: "El correo de la cuenta no es válido" })
      .trim()
      .toLowerCase(),
    password: z
      .string({ error: "La contraseña de Gmail es requerida" })
      .min(1)
      .max(200),
    maxDevices: z.number().int().min(1).max(20).default(3),
    accountStartDate: z.coerce.date(),
    accountEndDate: z.coerce.date(),
    notes: z.string().max(1000).optional(),
    ...keyCostFields,
  })
  .refine((data) => data.accountEndDate > data.accountStartDate, {
    message: "La fecha de fin debe ser posterior a la de inicio",
    path: ["accountEndDate"],
  });

export const assignGamingSlotSchema = z.object({
  customerWhatsapp: whatsappSchema,
  customerName: z
    .string({ error: "El nombre del cliente es requerido" })
    .trim()
    .min(2)
    .max(80),
  pricePaid: z.number().positive("El precio pagado debe ser mayor a 0"),
  productId: z.uuid({ error: "productId inválido" }),
  notes: z.string().max(1000).optional(),
  clientStartDate: z.coerce.date().optional(),
});

export const gamingAccountIdSchema = z.object({
  id: z.string().min(1),
});

export const listGamingAccountsQuerySchema = z.object({
  billingCycle: z.enum(GamingBillingCycleList).optional(),
});

export const renewalsBoardQuerySchema = z.object({
  status: z.enum(["expiring", "expired", "active"]).default("expiring"),
  billingCycle: z.enum(GamingBillingCycleList).optional(),
});

export const gamingLookupQuerySchema = z.object({
  q: z.string().trim().min(1, "Ingresá una KEY o ID de reclamos"),
});

export const renewGamingKeySchema = z.object({
  renewingDeviceIds: z
    .array(z.string().min(1))
    .min(1, "Seleccioná los slots que renuevan"),
  accountEndDate: z.coerce.date().optional(),
  redeliver: z.boolean().default(false),
  productId: z.uuid().optional(),
});

export const migratePayersToNewKeySchema = z
  .object({
    payerDeviceIds: z
      .array(z.string().min(1))
      .min(1, "Seleccioná al menos un slot que paga"),
    pgsharpKey: pgsharpKeySchema,
    email: z.email().trim().toLowerCase().optional(),
    password: z.string().min(1).max(200),
    maxDevices: z.number().int().min(1).max(20).default(3),
    billingCycle: z.enum(GamingBillingCycleList).optional(),
    accountStartDate: z.coerce.date(),
    accountEndDate: z.coerce.date(),
    productId: z.uuid({ error: "productId inválido" }),
    notes: z.string().max(1000).optional(),
    groupLabel: z.string().trim().max(80).optional(),
    ...keyCostFields,
  })
  .refine((data) => data.accountEndDate > data.accountStartDate, {
    message: "La fecha de fin debe ser posterior a la de inicio",
    path: ["accountEndDate"],
  });

export type CreateGamingAccountDto = z.infer<typeof createGamingAccountSchema>;
export type AssignGamingSlotDto = z.infer<typeof assignGamingSlotSchema>;
export type GamingAccountIdDto = z.infer<typeof gamingAccountIdSchema>;
export type ListGamingAccountsQueryDto = z.infer<
  typeof listGamingAccountsQuerySchema
>;
export type RenewalsBoardQueryDto = z.infer<typeof renewalsBoardQuerySchema>;
export type GamingLookupQueryDto = z.infer<typeof gamingLookupQuerySchema>;
export type RenewGamingKeyDto = z.infer<typeof renewGamingKeySchema>;
export type MigratePayersToNewKeyDto = z.infer<
  typeof migratePayersToNewKeySchema
>;
