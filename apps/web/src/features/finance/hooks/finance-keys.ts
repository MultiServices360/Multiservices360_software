import type { ListExpensesQueryDto } from '@ms360/shared';

export const financeKeys = {
  all: ['finance'] as const,
  summary: (year: number, month: number) =>
    [...financeKeys.all, 'summary', year, month] as const,
  expenses: (query: ListExpensesQueryDto) =>
    [...financeKeys.all, 'expenses', query] as const,
};
