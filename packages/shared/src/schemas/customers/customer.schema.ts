import { z } from "zod";

import { whatsappSchema } from "../fields/whatsapp.schema";

export const CUSTOMERS_MAX_PAGE_SIZE = 50 as const;

const customerUsernameRegex = /^[a-z0-9._ñáéíóúü]{3,30}$/;

/** Trim, strip leading @, compose accents, lowercase. Pure — shared by web preview and API. */
export function normalizeCustomerUsername(value: string): string {
  return value.trim().replace(/^@+/, "").normalize("NFC").toLowerCase();
}

export const customerUsernameSchema = z
  .string({ error: "El usuario es requerido" })
  .transform(normalizeCustomerUsername)
  .pipe(
    z.string().regex(customerUsernameRegex, {
      error:
        "Usuario inválido: 3 a 30 caracteres, solo letras, números, punto o guion bajo",
    }),
  );

const customerNameSchema = z
  .string({ error: "El nombre es requerido" })
  .trim()
  .min(2, "El nombre debe tener al menos 2 caracteres")
  .max(80);

export const createCustomerSchema = z.object({
  username: customerUsernameSchema,
  name: customerNameSchema,
  whatsapp: whatsappSchema,
  notes: z.string().trim().max(500).optional(),
});

export const updateCustomerSchema = z
  .object({
    username: customerUsernameSchema.optional(),
    name: customerNameSchema.optional(),
    whatsapp: whatsappSchema.optional(),
    notes: z.string().trim().max(500).nullable().optional(),
  })
  .refine(
    (data) =>
      data.username !== undefined ||
      data.name !== undefined ||
      data.whatsapp !== undefined ||
      data.notes !== undefined,
    { message: "Indicá al menos un campo para actualizar" },
  );

export const CUSTOMER_USERNAME_FILTERS = ["all", "with", "without"] as const;

export type CustomerUsernameFilter = (typeof CUSTOMER_USERNAME_FILTERS)[number];

export const CUSTOMER_ADVANCE_FILTERS = ["all", "with", "without"] as const;

export type CustomerAdvanceFilter = (typeof CUSTOMER_ADVANCE_FILTERS)[number];

export const addCustomerAdvanceSchema = z.object({
  amount: z
    .number({ error: "El monto es requerido" })
    .positive("El adelanto debe ser mayor a 0")
    .max(100_000, "Monto demasiado alto"),
});

export const listCustomersQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce
    .number()
    .int()
    .min(1)
    .max(CUSTOMERS_MAX_PAGE_SIZE)
    .default(12),
  q: z.string().trim().optional(),
  usernameFilter: z.enum(CUSTOMER_USERNAME_FILTERS).default("all"),
  advanceFilter: z.enum(CUSTOMER_ADVANCE_FILTERS).default("all"),
});

export const customerIdParamSchema = z.object({
  id: z.string().min(1),
});

const dateLike = z.union([z.string(), z.date()]);

export const customerListItemSchema = z.object({
  id: z.string(),
  username: z.string().nullable(),
  name: z.string(),
  whatsapp: z.string().nullable(),
  notes: z.string().nullable(),
  advanceBalance: z.number().nonnegative(),
  purchasesCount: z.number().int().nonnegative(),
  createdAt: dateLike,
});

export const listCustomersResponseSchema = z.object({
  items: z.array(customerListItemSchema),
  total: z.number().int().nonnegative(),
  page: z.number().int().min(1),
  pageSize: z.number().int().min(1),
});

export const customerStatsSchema = z.object({
  purchasesCount: z.number().int().nonnegative(),
  totalSpentBs: z.number().nonnegative(),
  lastPurchaseAt: dateLike.nullable(),
  activeSlots: z.number().int().nonnegative(),
});

export const customerPurchaseSchema = z.object({
  saleId: z.string(),
  claimId: z.string(),
  soldAt: dateLike,
  totalRevenue: z.number(),
  productName: z.string(),
  gamingAccountId: z.string().nullable(),
  pgsharpKey: z.string().nullable(),
  deviceLabel: z.string().nullable(),
});

export const customerActiveSlotSchema = z.object({
  deviceId: z.string(),
  deviceLabel: z.string(),
  gamingAccountId: z.string(),
  pgsharpKey: z.string(),
  accountEndDate: dateLike,
});

export const CUSTOMER_PROFILE_PAGE_SIZE = 5 as const;

export const customerProfileQuerySchema = z.object({
  slotsPage: z.coerce.number().int().min(1).optional().default(1),
  slotsQ: z.string().trim().max(80).optional(),
  purchasesPage: z.coerce.number().int().min(1).optional().default(1),
  purchasesQ: z.string().trim().max(80).optional(),
});

const customerListPageSchema = z.object({
  total: z.number().int().nonnegative(),
  page: z.number().int().min(1),
  pageSize: z.number().int().min(1),
});

export const customerProfileResponseSchema = z.object({
  id: z.string(),
  username: z.string().nullable(),
  name: z.string(),
  whatsapp: z.string().nullable(),
  notes: z.string().nullable(),
  advanceBalance: z.number().nonnegative(),
  advanceUpdatedAt: dateLike.nullable(),
  createdAt: dateLike,
  updatedAt: dateLike,
  stats: customerStatsSchema,
  recentPurchases: z.array(customerPurchaseSchema),
  activeSlotList: z.array(customerActiveSlotSchema),
  soonestSlot: customerActiveSlotSchema.nullable(),
  slotsPage: customerListPageSchema,
  purchasesPage: customerListPageSchema,
});

export type CreateCustomerDto = z.infer<typeof createCustomerSchema>;
export type UpdateCustomerDto = z.infer<typeof updateCustomerSchema>;
export type AddCustomerAdvanceDto = z.infer<typeof addCustomerAdvanceSchema>;
export type ListCustomersQueryDto = z.infer<typeof listCustomersQuerySchema>;
export type CustomerProfileQueryDto = z.infer<typeof customerProfileQuerySchema>;
export type CustomerListItemDto = z.infer<typeof customerListItemSchema>;
export type ListCustomersResponseDto = z.infer<
  typeof listCustomersResponseSchema
>;
export type CustomerStatsDto = z.infer<typeof customerStatsSchema>;
export type CustomerPurchaseDto = z.infer<typeof customerPurchaseSchema>;
export type CustomerActiveSlotDto = z.infer<typeof customerActiveSlotSchema>;
export type CustomerProfileResponseDto = z.infer<
  typeof customerProfileResponseSchema
>;
