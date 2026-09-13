import type {
  CashPeriodResponseDto,
  CashflowSummaryResponseDto,
  CreateExpenseDto,
  ExpenseResponseDto,
  ListExpensesQueryDto,
  ListExpensesResponseDto,
  SetStartingBalanceDto,
} from '@ms360/shared';
import { apiFetch } from '../../../shared/api/client';

export async function fetchCashflowSummary(
  year: number,
  month: number,
): Promise<CashflowSummaryResponseDto> {
  return apiFetch<CashflowSummaryResponseDto>(
    `/finance/summary?year=${year}&month=${month}`,
  );
}

export async function setStartingBalance(
  dto: SetStartingBalanceDto,
): Promise<CashPeriodResponseDto> {
  return apiFetch<CashPeriodResponseDto>('/finance/starting-balance', {
    method: 'POST',
    body: JSON.stringify(dto),
  });
}

export async function fetchExpensesList(
  query: ListExpensesQueryDto,
): Promise<ListExpensesResponseDto> {
  const params = new URLSearchParams();
  if (query.page) params.set('page', String(query.page));
  if (query.pageSize) params.set('pageSize', String(query.pageSize));
  if (query.year) params.set('year', String(query.year));
  if (query.month) params.set('month', String(query.month));
  if (query.category) params.set('category', query.category);
  if (query.search) params.set('search', query.search);

  const qs = params.toString();
  return apiFetch<ListExpensesResponseDto>(
    `/finance/expenses${qs ? `?${qs}` : ''}`,
  );
}

export async function createExpense(
  dto: CreateExpenseDto,
): Promise<ExpenseResponseDto> {
  return apiFetch<ExpenseResponseDto>('/finance/expenses', {
    method: 'POST',
    body: JSON.stringify(dto),
  });
}

export async function deleteExpense(id: string): Promise<void> {
  await apiFetch<void>(`/finance/expenses/${id}`, {
    method: 'DELETE',
  });
}
