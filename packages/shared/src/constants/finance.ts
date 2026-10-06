/** Expense categories recognized by the finance and cashflow module. */
export const EXPENSE_CATEGORIES = {
  FOOD: "ALIMENTACION",
  PERSONAL_WITHDRAWAL: "RETIRO_PERSONAL",
  TOOLS: "HERRAMIENTAS",
  SERVICES: "SERVICIOS",
  REFUND: "REEMBOLSO",
  OTHER: "OTROS",
} as const;

export type ExpenseCategory =
  (typeof EXPENSE_CATEGORIES)[keyof typeof EXPENSE_CATEGORIES];

export const ExpenseCategoryList = Object.values(EXPENSE_CATEGORIES) as [
  ExpenseCategory,
  ...ExpenseCategory[],
];

/** Spanish labels for expense categories in UI displays. */
export const EXPENSE_CATEGORY_LABELS: Record<ExpenseCategory, string> = {
  ALIMENTACION: "Alimentación / Comidas",
  RETIRO_PERSONAL: "Retiro Personal",
  HERRAMIENTAS: "Herramientas / Software",
  SERVICIOS: "Servicios Básicos / Internet",
  REEMBOLSO: "Reembolso",
  OTROS: "Otros Gastos",
};

/** Platforms associated with expenses or operations. */
export const FINANCE_PLATFORMS = {
  PGSHARP: "pgsharp",
  TOPUP: "topup",
  STREAMING: "streaming",
  HERRAMIENTAS: "herramientas",
  PERSONAL: "personal",
  GENERAL: "general",
} as const;

export type FinancePlatform =
  (typeof FINANCE_PLATFORMS)[keyof typeof FINANCE_PLATFORMS];
