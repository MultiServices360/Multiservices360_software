import { z } from "zod";
import {
  GAMING_BILLING_CYCLES,
  GamingBillingCycleList,
  PriceCorrectionStatusList,
} from "../../constants/gaming";
import {
  GAMING_ACCOUNTS_MAX_PAGE_SIZE,
  GamingAccountStatusFilterList,
} from "../../utils/gaming-health";
import { customerUsernameSchema } from "../customers/customer.schema";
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

const gmailEmailSchema = z
  .email({ error: "El correo de la cuenta no es válido" })
  .trim()
  .toLowerCase();

const gmailPasswordSchema = z
  .string({ error: "La contraseña de Gmail es requerida" })
  .min(1)
  .max(200);

export const createGamingMailboxSchema = z.object({
  email: gmailEmailSchema,
  password: gmailPasswordSchema,
  label: z.string().trim().max(80).optional(),
});

export const updateGamingMailboxSchema = z
  .object({
    email: gmailEmailSchema.optional(),
    password: gmailPasswordSchema.optional(),
    label: z.string().trim().max(80).optional(),
    isActive: z.boolean().optional(),
  })
  .refine(
    (data) =>
      data.email !== undefined ||
      data.password !== undefined ||
      data.label !== undefined ||
      data.isActive !== undefined,
    {
      message: "Debes enviar al menos un campo para actualizar",
      path: ["root"],
    },
  );

export const gamingMailboxIdSchema = z.object({
  id: z.string().min(1),
});

export const gamingMailboxResponseSchema = z.object({
  id: z.string().min(1),
  email: z.string().email(),
  label: z.string().nullable(),
  isActive: z.boolean(),
  accountsCount: z.number().int().optional(),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
});

export const listGamingMailboxesResponseSchema = z.object({
  items: z.array(gamingMailboxResponseSchema),
});

function hasMailboxCredentials(data: {
  mailboxId?: string;
  email?: string;
  password?: string;
}): boolean {
  const hasMailbox = Boolean(data.mailboxId);
  const hasPair = Boolean(data.email && data.password);
  return hasMailbox !== hasPair;
}

export const createGamingAccountSchema = z
  .object({
    pgsharpKey: pgsharpKeySchema,
    /** @deprecated Prefer omitting — server sets accountId = pgsharpKey */
    accountId: z.string().trim().min(1).max(80).optional(),
    platform: z.string().trim().min(1).max(40).default("pgsharp"),
    groupLabel: z.string().trim().max(80).optional(),
    billingCycle: billingCycleSchema,
    mailboxId: z.string().min(1).optional(),
    email: gmailEmailSchema.optional(),
    password: gmailPasswordSchema.optional(),
    maxDevices: z.number().int().min(1).max(20).default(3),
    accountStartDate: z.coerce.date(),
    accountEndDate: z.coerce.date(),
    notes: z.string().max(1000).optional(),
    ...keyCostFields,
  })
  .refine((data) => data.accountEndDate > data.accountStartDate, {
    message: "La fecha de fin debe ser posterior a la de inicio",
    path: ["accountEndDate"],
  })
  .refine(hasMailboxCredentials, {
    message: "Elegí una cuenta Gmail del catálogo o ingresá email y contraseña nuevos",
    path: ["mailboxId"],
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
  customerId: z.string().min(1).optional(),
  customerUsername: customerUsernameSchema.optional(),
});

export const gamingAccountIdSchema = z.object({
  id: z.string().min(1),
});

export const gamingDeviceIdSchema = z.object({
  id: z.string().min(1),
});

export const GAMING_ACCOUNTS_SORT_OPTIONS = [
  "newest",
  "expiring_soon",
] as const;
export type GamingAccountsSortOption =
  (typeof GAMING_ACCOUNTS_SORT_OPTIONS)[number];

export const listGamingAccountsQuerySchema = z.object({
  billingCycle: z.enum(GamingBillingCycleList).optional(),
  q: z.string().trim().optional(),
  status: z.enum(GamingAccountStatusFilterList).default("todos"),
  sortBy: z.enum(GAMING_ACCOUNTS_SORT_OPTIONS).default("newest"),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce
    .number()
    .int()
    .min(1)
    .max(GAMING_ACCOUNTS_MAX_PAGE_SIZE)
    .default(9),
});

export const renewalsBoardQuerySchema = z.object({
  status: z.enum(["expiring", "expired", "active"]).default("expiring"),
  billingCycle: z.enum(GamingBillingCycleList).optional(),
});

export const gamingLookupQuerySchema = z.object({
  q: z.string().trim().min(1, "Ingresá una KEY o ID de reclamos"),
});

export const updateGamingAccountSchema = z
  .object({
    mailboxId: z.string().min(1).optional(),
    email: gmailEmailSchema.optional(),
    password: gmailPasswordSchema.optional(),
    groupLabel: z.string().trim().max(80).optional(),
    billingCycle: billingCycleSchema.optional(),
    accountStartDate: z.coerce.date().optional(),
    accountEndDate: z.coerce.date().optional(),
    costUsd: z.number().positive().optional(),
    exchangeRateBs: z.number().positive().optional(),
    costPrice: z.number().nonnegative().optional(),
    notes: z.string().max(1000).optional(),
    isActive: z.boolean().optional(),
  })
  .refine(
    (data) => {
      if (data.accountStartDate && data.accountEndDate) {
        return data.accountEndDate > data.accountStartDate;
      }
      return true;
    },
    {
      message: "La fecha de fin debe ser posterior a la de inicio",
      path: ["accountEndDate"],
    },
  );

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
    mailboxId: z.string().min(1).optional(),
    email: gmailEmailSchema.optional(),
    password: gmailPasswordSchema.optional(),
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
  })
  .refine(hasMailboxCredentials, {
    message: "Elegí una cuenta Gmail del catálogo o ingresá email y contraseña nuevos",
    path: ["mailboxId"],
  });

export const migratePayersToExistingKeySchema = z.object({
  payerDeviceIds: z
    .array(z.string().min(1))
    .min(1, "Seleccioná al menos un slot que paga"),
  targetAccountId: z
    .string({ error: "Seleccioná la KEY de destino" })
    .min(1, "Seleccioná la KEY de destino"),
  productId: z.uuid({ error: "productId inválido" }).optional(),
});

export type CreateGamingMailboxDto = z.infer<typeof createGamingMailboxSchema>;
export type UpdateGamingMailboxDto = z.infer<typeof updateGamingMailboxSchema>;
export type GamingMailboxIdDto = z.infer<typeof gamingMailboxIdSchema>;
export type GamingMailboxResponseDto = z.infer<
  typeof gamingMailboxResponseSchema
>;
export type ListGamingMailboxesResponseDto = z.infer<
  typeof listGamingMailboxesResponseSchema
>;
export type CreateGamingAccountDto = z.infer<typeof createGamingAccountSchema>;
export type UpdateGamingAccountDto = z.infer<typeof updateGamingAccountSchema>;
export type AssignGamingSlotDto = z.infer<typeof assignGamingSlotSchema>;
export type UpdateGamingSlotDto = z.infer<typeof updateGamingSlotSchema>;
export type PrepaidGamingRenewalDto = z.infer<
  typeof prepaidGamingRenewalSchema
>;
export type GamingAccountIdDto = z.infer<typeof gamingAccountIdSchema>;
export type GamingDeviceIdDto = z.infer<typeof gamingDeviceIdSchema>;
export type ListGamingAccountsQueryDto = z.infer<
  typeof listGamingAccountsQuerySchema
>;
export type RenewalsBoardQueryDto = z.infer<typeof renewalsBoardQuerySchema>;
export type GamingLookupQueryDto = z.infer<typeof gamingLookupQuerySchema>;
export type RenewGamingKeyDto = z.infer<typeof renewGamingKeySchema>;
export type MigratePayersToNewKeyDto = z.infer<
  typeof migratePayersToNewKeySchema
>;
export type MigratePayersToExistingKeyDto = z.infer<
  typeof migratePayersToExistingKeySchema
>;

export const updateGamingSlotSchema = z
  .object({
    customerWhatsapp: whatsappSchema.optional(),
    customerName: z.string().trim().min(2).max(80).optional(),
    notes: z.string().max(1000).optional(),
  })
  .refine((data) => data.customerWhatsapp || data.customerName || data.notes, {
    message: "Debes enviar al menos un campo para actualizar",
    path: ["root"],
  });

export const prepaidGamingRenewalSchema = z.object({
  amount: z.number().positive("El monto debe ser mayor a 0"),
});

export const createPriceCorrectionSchema = z.object({
  proposedPrice: z.number().positive("El precio propuesto debe ser mayor a 0"),
  reason: z
    .string({ error: "El motivo es requerido" })
    .trim()
    .min(8, "Explicá el motivo (mínimo 8 caracteres)")
    .max(500),
});

export const reviewPriceCorrectionSchema = z.object({
  action: z.enum(["apply", "reject"]),
  note: z.string().trim().max(500).optional(),
});

export const adminAdjustSlotPriceSchema = z.object({
  pricePaid: z.number().positive("El precio debe ser mayor a 0"),
  reason: z
    .string({ error: "El motivo de auditoría es requerido" })
    .trim()
    .min(8, "Explicá el motivo (mínimo 8 caracteres)")
    .max(500),
});

export const listPriceCorrectionsQuerySchema = z.object({
  status: z.enum(PriceCorrectionStatusList).default("PENDING"),
});

export const priceCorrectionIdSchema = z.object({
  id: z.string().min(1),
});

export const priceCorrectionResponseSchema = z.object({
  id: z.string().min(1),
  gamingDeviceId: z.string().min(1),
  gamingAccountId: z.string().min(1),
  saleId: z.string().min(1),
  pgsharpKey: z.string(),
  deviceLabel: z.string(),
  customerName: z.string().nullable(),
  requestedByUsername: z.string(),
  reviewedByUsername: z.string().nullable(),
  currentPrice: z.number(),
  proposedPrice: z.number(),
  reason: z.string(),
  reviewNote: z.string().nullable(),
  status: z.enum(PriceCorrectionStatusList),
  createdAt: z.coerce.date(),
  reviewedAt: z.coerce.date().nullable(),
});

export const listPriceCorrectionsResponseSchema = z.object({
  items: z.array(priceCorrectionResponseSchema),
});

export const gamingDeviceResponseSchema = z.object({
  id: z.string().min(1),
  deviceLabel: z.string(),
  status: z.enum(["AVAILABLE", "OCCUPIED"]),
  customerId: z.string().nullable(),
  customerWhatsapp: z.string().nullable(),
  customerName: z.string().nullable(),
  customerUsername: z.string().nullable(),
  customerAdvanceBalance: z.number().nonnegative().default(0),
  clientStartDate: z.coerce.date().nullable(),
  pricePaid: z.number().nullable(),
  prepaidRenewalAmount: z.number().nullable(),
  prepaidRenewalAt: z.coerce.date().nullable(),
  notes: z.string().nullable(),
  claimId: z.string().nullable(),
  pendingPriceCorrection: z.boolean().optional(),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
});

export const gamingMarginResponseSchema = z.object({
  costPrice: z.number(),
  revenue: z.number(),
  profit: z.number(),
  underfunded: z.boolean(),
});

export const gamingAccountResponseSchema = z.object({
  id: z.string().min(1),
  accountId: z.string(),
  pgsharpKey: z.string(),
  platform: z.string(),
  groupLabel: z.string().nullable(),
  email: z.string(),
  maxDevices: z.number().int(),
  billingCycle: z.enum(GamingBillingCycleList),
  accountStartDate: z.coerce.date(),
  accountEndDate: z.coerce.date(),
  costPrice: z.number(),
  costUsd: z.number().nullable(),
  exchangeRateBs: z.number().nullable(),
  notes: z.string().nullable(),
  isActive: z.boolean(),
  availableSlots: z.number().int(),
  hasEmptySlots: z.boolean().optional(),
  margin: gamingMarginResponseSchema.optional(),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
  devices: z.array(gamingDeviceResponseSchema),
});

export const gamingAccountsPageResponseSchema = z.object({
  items: z.array(gamingAccountResponseSchema),
  total: z.number().int().nonnegative(),
  page: z.number().int().min(1),
  pageSize: z.number().int().min(1),
});

export const gamingMetricsResponseSchema = z.object({
  availableSlots: z.number().int(),
  occupiedSlots: z.number().int(),
  activeAccounts: z.number().int(),
  accountsExpiringSoon: z.number().int(),
});

export const gamingLookupResponseSchema = z.object({
  matchedBy: z.enum(["key", "claimId"]),
  claimId: z.string().nullable(),
  deviceId: z.string().nullable(),
  account: gamingAccountResponseSchema,
});

export type GamingDeviceResponseDto = z.infer<typeof gamingDeviceResponseSchema>;
export type GamingAccountResponseDto = z.infer<
  typeof gamingAccountResponseSchema
>;
export type GamingMetricsResponseDto = z.infer<
  typeof gamingMetricsResponseSchema
>;
export type GamingLookupResponseDto = z.infer<typeof gamingLookupResponseSchema>;
export type GamingAccountsPageResponseDto = z.infer<
  typeof gamingAccountsPageResponseSchema
>;
export type CreatePriceCorrectionDto = z.infer<
  typeof createPriceCorrectionSchema
>;
export type ReviewPriceCorrectionDto = z.infer<
  typeof reviewPriceCorrectionSchema
>;
export type AdminAdjustSlotPriceDto = z.infer<
  typeof adminAdjustSlotPriceSchema
>;
export type ListPriceCorrectionsQueryDto = z.infer<
  typeof listPriceCorrectionsQuerySchema
>;
export type PriceCorrectionIdDto = z.infer<typeof priceCorrectionIdSchema>;
export type PriceCorrectionResponseDto = z.infer<
  typeof priceCorrectionResponseSchema
>;
export type ListPriceCorrectionsResponseDto = z.infer<
  typeof listPriceCorrectionsResponseSchema
>;
