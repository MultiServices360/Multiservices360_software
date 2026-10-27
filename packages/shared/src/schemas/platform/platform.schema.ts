import { z } from "zod";

import {
  PLATFORM_DEFAULT_DURATION_DAYS,
  PLATFORM_ORDERS_MAX_PAGE_SIZE,
  PlatformFamilyList,
  PlatformMenuList,
  PlatformOrderStatusList,
  PlatformSupplierKindList,
  PlatformTransactionSourceList,
  PLATFORM_TRANSACTION_SOURCES,
} from "../../constants/platform";
import { whatsappSchema } from "../fields/whatsapp.schema";

const optionalNotes = z.string().trim().max(500).optional();

const money = z.coerce.number().positive("El monto debe ser mayor a 0");

const dateOnly = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "La fecha debe tener formato AAAA-MM-DD");

export const createPlatformSupplierSchema = z.object({
  name: z
    .string({ error: "El nombre del proveedor es requerido" })
    .trim()
    .min(2, "El nombre debe tener al menos 2 caracteres")
    .max(80),
  kind: z.enum(PlatformSupplierKindList, {
    error: "Tipo de proveedor inválido",
  }),
  notes: optionalNotes,
});

export const updatePlatformSupplierSchema = z
  .object({
    name: z.string().trim().min(2).max(80).optional(),
    kind: z.enum(PlatformSupplierKindList).optional(),
    notes: z.string().trim().max(500).nullable().optional(),
    isActive: z.boolean().optional(),
  })
  .refine(
    (data) =>
      data.name !== undefined ||
      data.kind !== undefined ||
      data.notes !== undefined ||
      data.isActive !== undefined,
    { message: "Indicá al menos un campo para actualizar" },
  );

export const createPlatformSkuSchema = z.object({
  family: z.enum(PlatformFamilyList, { error: "Familia inválida" }),
  name: z
    .string({ error: "El nombre del producto es requerido" })
    .trim()
    .min(2)
    .max(80),
  screenCount: z.coerce.number().int().min(1).max(20).optional(),
  defaultDurationDays: z.coerce
    .number()
    .int()
    .min(1)
    .max(3660)
    .optional()
    .default(PLATFORM_DEFAULT_DURATION_DAYS),
});

export const updatePlatformSkuSchema = z
  .object({
    family: z.enum(PlatformFamilyList).optional(),
    name: z.string().trim().min(2).max(80).optional(),
    screenCount: z.coerce.number().int().min(1).max(20).nullable().optional(),
    defaultDurationDays: z.coerce.number().int().min(1).max(3660).optional(),
    isActive: z.boolean().optional(),
  })
  .refine(
    (data) =>
      data.family !== undefined ||
      data.name !== undefined ||
      data.screenCount !== undefined ||
      data.defaultDurationDays !== undefined ||
      data.isActive !== undefined,
    { message: "Indicá al menos un campo para actualizar" },
  );

export const createPlatformOfferSchema = z.object({
  supplierId: z.string({ error: "El proveedor es requerido" }).min(1),
  skuId: z.string({ error: "El producto es requerido" }).min(1),
  referenceCostBs: money,
});

export const updatePlatformOfferSchema = z
  .object({
    referenceCostBs: money.optional(),
    isActive: z.boolean().optional(),
  })
  .refine(
    (data) =>
      data.referenceCostBs !== undefined || data.isActive !== undefined,
    { message: "Indicá al menos un campo para actualizar" },
  );

export const createPlatformOrderSchema = z
  .object({
    skuId: z.string({ error: "El producto es requerido" }).min(1),
    supplierId: z.string({ error: "El proveedor es requerido" }).min(1),
    supplierTransactionRef: z
      .string({ error: "El código es requerido" })
      .trim()
      .min(1, "El código es requerido")
      .max(120),
    transactionSource: z
      .enum(PlatformTransactionSourceList)
      .optional()
      .default(PLATFORM_TRANSACTION_SOURCES.SUPPLIER),
    startsAt: dateOnly,
    durationDays: z.coerce.number().int().min(1).max(3660).optional(),
    costBs: money,
    salePriceBs: money,
    customerId: z.string().min(1).optional(),
    whatsapp: whatsappSchema.optional(),
    notes: optionalNotes,
  })
  .refine((data) => data.customerId !== undefined || data.whatsapp !== undefined, {
    message: "Indicá un cliente registrado o un WhatsApp",
  });

export const listPlatformOrdersQuerySchema = z.object({
  page: z.coerce.number().int().min(1).optional().default(1),
  pageSize: z.coerce
    .number()
    .int()
    .min(1)
    .max(PLATFORM_ORDERS_MAX_PAGE_SIZE)
    .optional()
    .default(12),
  q: z.string().trim().optional(),
  status: z.enum(PlatformOrderStatusList).optional(),
  menu: z.enum(PlatformMenuList).optional(),
});

export const listPlatformSkusQuerySchema = z.object({
  menu: z.enum(PlatformMenuList).optional(),
});

export const platformRefundSchema = z.object({
  asOf: dateOnly.optional(),
});

export const platformSupplierResponseSchema = z.object({
  id: z.string(),
  name: z.string(),
  kind: z.enum(PlatformSupplierKindList),
  notes: z.string().nullable(),
  isActive: z.boolean(),
  createdAt: z.union([z.string(), z.date()]),
  updatedAt: z.union([z.string(), z.date()]),
});

export const platformSkuResponseSchema = z.object({
  id: z.string(),
  productId: z.string(),
  family: z.enum(PlatformFamilyList),
  name: z.string(),
  screenCount: z.number().int().nullable(),
  defaultDurationDays: z.number().int(),
  isActive: z.boolean(),
  createdAt: z.union([z.string(), z.date()]),
  updatedAt: z.union([z.string(), z.date()]),
});

export const platformOfferResponseSchema = z.object({
  id: z.string(),
  supplierId: z.string(),
  skuId: z.string(),
  supplierName: z.string(),
  skuName: z.string(),
  referenceCostBs: z.number(),
  isActive: z.boolean(),
  createdAt: z.union([z.string(), z.date()]),
  updatedAt: z.union([z.string(), z.date()]),
});

export const platformProgressSchema = z.object({
  daysUsed: z.number().int(),
  durationDays: z.number().int(),
  consumedBs: z.number(),
  refundBs: z.number(),
  ratio: z.number(),
});

export const platformOrderResponseSchema = z.object({
  id: z.string(),
  skuId: z.string(),
  supplierId: z.string(),
  saleId: z.string(),
  claimId: z.string(),
  customerId: z.string().nullable(),
  customerName: z.string().nullable(),
  whatsapp: z.string().nullable(),
  supplierTransactionRef: z.string(),
  transactionSource: z.enum(PlatformTransactionSourceList),
  startsAt: z.string(),
  endsAt: z.string(),
  durationDays: z.number().int(),
  costBs: z.number(),
  salePriceBs: z.number(),
  profitBs: z.number(),
  status: z.enum(PlatformOrderStatusList),
  refundExpenseId: z.string().nullable(),
  refundAsOf: z.string().nullable(),
  notes: z.string().nullable(),
  skuName: z.string(),
  family: z.enum(PlatformFamilyList),
  screenCount: z.number().int().nullable(),
  supplierName: z.string(),
  supplierKind: z.enum(PlatformSupplierKindList),
  progress: platformProgressSchema,
  createdAt: z.union([z.string(), z.date()]),
});

export const listPlatformOrdersResponseSchema = z.object({
  items: z.array(platformOrderResponseSchema),
  total: z.number().int().nonnegative(),
  page: z.number().int().min(1),
  pageSize: z.number().int().min(1),
});

export const updatePlatformOrderSchema = z
  .object({
    supplierTransactionRef: z.string().trim().min(3).max(120).optional(),
    startsAt: dateOnly.optional(),
    durationDays: z.coerce.number().int().min(1).max(3650).optional(),
    costBs: money.optional(),
    salePriceBs: money.optional(),
    whatsapp: whatsappSchema.nullable().optional(),
    notes: optionalNotes,
    status: z.enum(PlatformOrderStatusList).optional(),
  })
  .refine(
    (data) => Object.values(data).some((val) => val !== undefined),
    { message: "Indicá al menos un campo para actualizar" },
  );

export type CreatePlatformSupplierDto = z.infer<
  typeof createPlatformSupplierSchema
>;
export type UpdatePlatformSupplierDto = z.infer<
  typeof updatePlatformSupplierSchema
>;
export type CreatePlatformSkuDto = z.infer<typeof createPlatformSkuSchema>;
export type UpdatePlatformSkuDto = z.infer<typeof updatePlatformSkuSchema>;
export type CreatePlatformOfferDto = z.infer<typeof createPlatformOfferSchema>;
export type UpdatePlatformOfferDto = z.infer<typeof updatePlatformOfferSchema>;
export type CreatePlatformOrderDto = z.infer<typeof createPlatformOrderSchema>;
export type UpdatePlatformOrderDto = z.infer<typeof updatePlatformOrderSchema>;
export type ListPlatformOrdersQueryDto = z.infer<
  typeof listPlatformOrdersQuerySchema
>;
export type ListPlatformSkusQueryDto = z.infer<
  typeof listPlatformSkusQuerySchema
>;
export type PlatformRefundDto = z.infer<typeof platformRefundSchema>;
export type PlatformSupplierResponseDto = z.infer<
  typeof platformSupplierResponseSchema
>;
export type PlatformSkuResponseDto = z.infer<typeof platformSkuResponseSchema>;
export type PlatformOfferResponseDto = z.infer<
  typeof platformOfferResponseSchema
>;
export type PlatformOrderResponseDto = z.infer<
  typeof platformOrderResponseSchema
>;
export type ListPlatformOrdersResponseDto = z.infer<
  typeof listPlatformOrdersResponseSchema
>;
