import { z } from "zod";
import { ExpenseCategoryList } from "../../constants/finance";

export const createExpenseSchema = z.object({
  description: z
    .string({ error: "La descripción es requerida" })
    .trim()
    .min(1, "La descripción es requerida")
    .max(250, "La descripción debe tener menos de 250 caracteres"),
  category: z.enum(ExpenseCategoryList, {
    error: "Categoría de gasto inválida",
  }),
  amount: z.coerce
    .number({ error: "El monto debe ser numérico" })
    .positive("El monto debe ser mayor a 0"),
  expenseDate: z.coerce.date().default(() => new Date()),
  platform: z.string().trim().max(50).optional().default("general"),
  cashPeriodId: z.string().optional(),
});

export const updateExpenseSchema = z
  .object({
    description: z.string().trim().min(1).max(250).optional(),
    category: z.enum(ExpenseCategoryList).optional(),
    amount: z.coerce.number().positive("El monto debe ser mayor a 0").optional(),
    expenseDate: z.coerce.date().optional(),
    platform: z.string().trim().max(50).nullable().optional(),
    cashPeriodId: z.string().nullable().optional(),
  })
  .refine(
    (data) =>
      data.description !== undefined ||
      data.category !== undefined ||
      data.amount !== undefined ||
      data.expenseDate !== undefined ||
      data.platform !== undefined ||
      data.cashPeriodId !== undefined,
    { message: "Indicá al menos un campo para actualizar" },
  );

export const listExpensesQuerySchema = z.object({
  page: z.coerce.number().int().min(1).optional(),
  pageSize: z.coerce.number().int().min(1).max(100).optional(),
  year: z.coerce.number().int().min(2020).max(2100).optional(),
  month: z.coerce.number().int().min(1).max(12).optional(),
  category: z.string().optional(),
  search: z.string().trim().optional(),
});

export const expenseResponseSchema = z.object({
  id: z.string(),
  description: z.string(),
  category: z.string(),
  amount: z.number(),
  platform: z.string().nullable(),
  expenseDate: z.union([z.string(), z.date()]),
  cashPeriodId: z.string().nullable(),
  createdAt: z.union([z.string(), z.date()]),
});

export const listExpensesResponseSchema = z.object({
  items: z.array(expenseResponseSchema),
  total: z.number().int().nonnegative(),
  page: z.number().int().min(1),
  pageSize: z.number().int().min(1),
});

export const setStartingBalanceSchema = z.object({
  year: z.coerce
    .number({ error: "El año es requerido" })
    .int()
    .min(2020)
    .max(2100),
  month: z.coerce
    .number({ error: "El mes es requerido" })
    .int()
    .min(1)
    .max(12),
  startingBalance: z.coerce
    .number({ error: "El saldo inicial debe ser numérico" })
    .min(0, "El saldo inicial no puede ser negativo"),
  notes: z.string().trim().max(500).nullable().optional(),
});

export const cashPeriodResponseSchema = z.object({
  id: z.string(),
  year: z.number(),
  month: z.number(),
  startingBalance: z.number(),
  notes: z.string().nullable(),
  isClosed: z.boolean(),
  closedAt: z.union([z.string(), z.date()]).nullable(),
  createdAt: z.union([z.string(), z.date()]),
  updatedAt: z.union([z.string(), z.date()]),
});

export const cashflowSummaryQuerySchema = z.object({
  year: z.coerce
    .number({ error: "El año es requerido" })
    .int()
    .min(2020)
    .max(2100),
  month: z.coerce
    .number({ error: "El mes es requerido" })
    .int()
    .min(1)
    .max(12),
});

export const expenseCategorySummarySchema = z.object({
  category: z.string(),
  total: z.number(),
  count: z.number(),
});

export const cashflowSummaryResponseSchema = z.object({
  period: z.object({
    year: z.number(),
    month: z.number(),
    startingBalance: z.number(),
    isClosed: z.boolean(),
    notes: z.string().nullable(),
  }),
  revenue: z.number(),
  cogs: z.number(),
  ordersCost: z.number().default(0),
  grossProfit: z.number(),
  expenses: z.number(),
  netProfit: z.number(),
  projectedBankBalance: z.number(),
  salesCount: z.number(),
  keysPurchasedCount: z.number(),
  expensesByCategory: z.array(expenseCategorySummarySchema),
});

export type CreateExpenseDto = z.infer<typeof createExpenseSchema>;
export type UpdateExpenseDto = z.infer<typeof updateExpenseSchema>;
export type ListExpensesQueryDto = z.infer<typeof listExpensesQuerySchema>;
export type ExpenseResponseDto = z.infer<typeof expenseResponseSchema>;
export type ListExpensesResponseDto = z.infer<typeof listExpensesResponseSchema>;
export type SetStartingBalanceDto = z.infer<typeof setStartingBalanceSchema>;
export type CashPeriodResponseDto = z.infer<typeof cashPeriodResponseSchema>;
export type CashflowSummaryQueryDto = z.infer<typeof cashflowSummaryQuerySchema>;
export type ExpenseCategorySummaryDto = z.infer<typeof expenseCategorySummarySchema>;
export type CashflowSummaryResponseDto = z.infer<
  typeof cashflowSummaryResponseSchema
>;
