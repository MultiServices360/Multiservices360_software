import { z } from "zod";

import { whatsappSchema } from "../fields/whatsapp.schema";
import {
  TOPUP_ORDERS_MAX_PAGE_SIZE,
  TopUpOrderStatusList,
  TopUpSkuKindList,
  TopUpSupplierKindList,
} from "../../constants/topup";

const optionalTrimmed = z.string().trim().max(120).optional();

const optionalNotes = z.string().trim().max(500).optional();

export const createTopUpSupplierSchema = z.object({
  name: z
    .string({ error: "El nombre del proveedor es requerido" })
    .trim()
    .min(2, "El nombre debe tener al menos 2 caracteres")
    .max(80),
  kind: z.enum(TopUpSupplierKindList, {
    error: "Tipo de proveedor inválido",
  }),
  regionCode: z.string().trim().max(8).optional(),
  notes: optionalNotes,
});

export const updateTopUpSupplierSchema = z
  .object({
    name: z.string().trim().min(2).max(80).optional(),
    kind: z.enum(TopUpSupplierKindList).optional(),
    regionCode: z.string().trim().max(8).nullable().optional(),
    notes: z.string().trim().max(500).nullable().optional(),
    isActive: z.boolean().optional(),
  })
  .refine(
    (data) =>
      data.name !== undefined ||
      data.kind !== undefined ||
      data.regionCode !== undefined ||
      data.notes !== undefined ||
      data.isActive !== undefined,
    { message: "Indicá al menos un campo para actualizar" },
  );

export const createTopUpSkuSchema = z.object({
  kind: z.enum(TopUpSkuKindList, { error: "Tipo de SKU inválido" }),
  name: z
    .string({ error: "El nombre del SKU es requerido" })
    .trim()
    .min(2)
    .max(80),
  baseUnits: z.coerce
    .number({ error: "Las unidades base son requeridas" })
    .int()
    .min(1, "Las unidades base deben ser al menos 1")
    .max(100000),
  bonusUnits: z.coerce.number().int().min(0).max(100000).optional().default(0),
  officialUsdHint: z.coerce.number().positive().optional(),
});

export const updateTopUpSkuSchema = z
  .object({
    kind: z.enum(TopUpSkuKindList).optional(),
    name: z.string().trim().min(2).max(80).optional(),
    baseUnits: z.coerce.number().int().min(1).max(100000).optional(),
    bonusUnits: z.coerce.number().int().min(0).max(100000).optional(),
    officialUsdHint: z.coerce.number().positive().nullable().optional(),
    isActive: z.boolean().optional(),
  })
  .refine(
    (data) =>
      data.kind !== undefined ||
      data.name !== undefined ||
      data.baseUnits !== undefined ||
      data.bonusUnits !== undefined ||
      data.officialUsdHint !== undefined ||
      data.isActive !== undefined,
    { message: "Indicá al menos un campo para actualizar" },
  );

export const createTopUpOfferSchema = z.object({
  supplierId: z.string({ error: "El proveedor es requerido" }).min(1),
  skuId: z.string({ error: "El SKU es requerido" }).min(1),
  costUsd: z.coerce
    .number({ error: "El costo USD es requerido" })
    .positive("El costo USD debe ser mayor a 0"),
});

export const updateTopUpOfferSchema = z
  .object({
    costUsd: z.coerce.number().positive("El costo USD debe ser mayor a 0").optional(),
    isActive: z.boolean().optional(),
  })
  .refine(
    (data) => data.costUsd !== undefined || data.isActive !== undefined,
    { message: "Indicá al menos un campo para actualizar" },
  );

export const createTopUpOrderSchema = z.object({
  skuId: z.string({ error: "El SKU es requerido" }).min(1),
  supplierId: z.string({ error: "El proveedor es requerido" }).min(1),
  customerWhatsapp: whatsappSchema,
  trainerNickname: optionalTrimmed,
  ptcUsername: optionalTrimmed,
  costUsd: z.coerce
    .number({ error: "El costo USD es requerido" })
    .positive("El costo USD debe ser mayor a 0"),
  fxRateBs: z.coerce
    .number({ error: "El tipo de cambio es requerido" })
    .positive("El tipo de cambio debe ser mayor a 0"),
  salePriceBs: z.coerce
    .number({ error: "El precio de venta es requerido" })
    .positive("El precio de venta debe ser mayor a 0"),
  paid: z.boolean().optional().default(false),
  delivered: z.boolean().optional().default(false),
  paymentLabel: optionalTrimmed,
  notes: optionalNotes,
  customerId: z.string().min(1).optional(),
});

export const listTopUpOrdersQuerySchema = z.object({
  page: z.coerce.number().int().min(1).optional().default(1),
  pageSize: z.coerce
    .number()
    .int()
    .min(1)
    .max(TOPUP_ORDERS_MAX_PAGE_SIZE)
    .optional()
    .default(12),
  q: z.string().trim().optional(),
  status: z.enum(TopUpOrderStatusList).optional(),
  payment: z.enum(["unpaid", "paid", "failed"]).optional(),
});

export const topUpComparisonQuerySchema = z.object({
  skuId: z.string().min(1).optional(),
});

export const topUpSupplierResponseSchema = z.object({
  id: z.string(),
  name: z.string(),
  kind: z.enum(TopUpSupplierKindList),
  regionCode: z.string().nullable(),
  notes: z.string().nullable(),
  isActive: z.boolean(),
  createdAt: z.union([z.string(), z.date()]),
  updatedAt: z.union([z.string(), z.date()]),
});

export const topUpSkuResponseSchema = z.object({
  id: z.string(),
  productId: z.string(),
  kind: z.enum(TopUpSkuKindList),
  name: z.string(),
  baseUnits: z.number().int(),
  bonusUnits: z.number().int(),
  officialUsdHint: z.number().nullable(),
  isActive: z.boolean(),
  createdAt: z.union([z.string(), z.date()]),
  updatedAt: z.union([z.string(), z.date()]),
});

export const topUpOfferResponseSchema = z.object({
  id: z.string(),
  supplierId: z.string(),
  skuId: z.string(),
  costUsd: z.number(),
  isActive: z.boolean(),
  supplierName: z.string(),
  supplierKind: z.enum(TopUpSupplierKindList),
  skuName: z.string(),
  skuKind: z.enum(TopUpSkuKindList),
  baseUnits: z.number().int(),
  bonusUnits: z.number().int(),
  costPerUnitUsd: z.number().nullable(),
  createdAt: z.union([z.string(), z.date()]),
  updatedAt: z.union([z.string(), z.date()]),
});

export const topUpOrderResponseSchema = z.object({
  id: z.string(),
  skuId: z.string(),
  supplierId: z.string(),
  saleId: z.string().nullable(),
  soldByUserId: z.string(),
  customerWhatsapp: z.string(),
  trainerNickname: z.string().nullable(),
  ptcUsername: z.string().nullable(),
  costUsd: z.number(),
  fxRateBs: z.number(),
  costBs: z.number(),
  salePriceBs: z.number(),
  profitBs: z.number(),
  status: z.enum(TopUpOrderStatusList),
  paymentLabel: z.string().nullable(),
  notes: z.string().nullable(),
  skuName: z.string(),
  skuKind: z.enum(TopUpSkuKindList),
  baseUnits: z.number().int(),
  bonusUnits: z.number().int(),
  supplierName: z.string(),
  supplierKind: z.enum(TopUpSupplierKindList),
  claimId: z.string().nullable(),
  createdAt: z.union([z.string(), z.date()]),
});

export const listTopUpOrdersResponseSchema = z.object({
  items: z.array(topUpOrderResponseSchema),
  total: z.number().int().nonnegative(),
  page: z.number().int().min(1),
  pageSize: z.number().int().min(1),
});

export const topUpComparisonOfferSchema = z.object({
  offerId: z.string(),
  supplierId: z.string(),
  supplierName: z.string(),
  supplierKind: z.enum(TopUpSupplierKindList),
  regionCode: z.string().nullable(),
  costUsd: z.number(),
  costBs: z.number(),
  costPerUnitUsd: z.number().nullable(),
  isCheapest: z.boolean(),
});

export const topUpComparisonRowSchema = z.object({
  skuId: z.string(),
  skuName: z.string(),
  skuKind: z.enum(TopUpSkuKindList),
  baseUnits: z.number().int(),
  bonusUnits: z.number().int(),
  officialUsdHint: z.number().nullable(),
  fxRateBs: z.number(),
  offers: z.array(topUpComparisonOfferSchema),
});

export const topUpComparisonResponseSchema = z.object({
  fxRateBs: z.number(),
  rows: z.array(topUpComparisonRowSchema),
});

export const updateTopUpOrderSchema = z
  .object({
    status: z.enum(TopUpOrderStatusList).optional(),
    customerWhatsapp: whatsappSchema.optional(),
    trainerNickname: optionalTrimmed,
    ptcUsername: optionalTrimmed,
    costUsd: z.coerce
      .number()
      .positive("El costo USD debe ser mayor a 0")
      .optional(),
    fxRateBs: z.coerce
      .number()
      .positive("El tipo de cambio debe ser mayor a 0")
      .optional(),
    salePriceBs: z.coerce
      .number()
      .positive("El precio de venta debe ser mayor a 0")
      .optional(),
    paymentLabel: optionalTrimmed,
    notes: optionalNotes,
  })
  .refine(
    (data) => Object.values(data).some((val) => val !== undefined),
    { message: "Indicá al menos un campo para actualizar" },
  );

export type CreateTopUpSupplierDto = z.infer<typeof createTopUpSupplierSchema>;
export type UpdateTopUpSupplierDto = z.infer<typeof updateTopUpSupplierSchema>;
export type CreateTopUpSkuDto = z.infer<typeof createTopUpSkuSchema>;
export type UpdateTopUpSkuDto = z.infer<typeof updateTopUpSkuSchema>;
export type CreateTopUpOfferDto = z.infer<typeof createTopUpOfferSchema>;
export type UpdateTopUpOfferDto = z.infer<typeof updateTopUpOfferSchema>;
export type CreateTopUpOrderDto = z.infer<typeof createTopUpOrderSchema>;
export type UpdateTopUpOrderDto = z.infer<typeof updateTopUpOrderSchema>;
export type ListTopUpOrdersQueryDto = z.infer<typeof listTopUpOrdersQuerySchema>;
export type TopUpComparisonQueryDto = z.infer<typeof topUpComparisonQuerySchema>;
export type TopUpSupplierResponseDto = z.infer<
  typeof topUpSupplierResponseSchema
>;
export type TopUpSkuResponseDto = z.infer<typeof topUpSkuResponseSchema>;
export type TopUpOfferResponseDto = z.infer<typeof topUpOfferResponseSchema>;
export type TopUpOrderResponseDto = z.infer<typeof topUpOrderResponseSchema>;
export type ListTopUpOrdersResponseDto = z.infer<
  typeof listTopUpOrdersResponseSchema
>;
export type TopUpComparisonResponseDto = z.infer<
  typeof topUpComparisonResponseSchema
>;
