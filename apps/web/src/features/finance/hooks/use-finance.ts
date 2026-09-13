import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type {
  CreateExpenseDto,
  ListExpensesQueryDto,
  SetStartingBalanceDto,
} from '@ms360/shared';
import {
  createExpense,
  deleteExpense,
  fetchCashflowSummary,
  fetchExpensesList,
  setStartingBalance,
} from '../api/finance-api';
import { financeKeys } from './finance-keys';

export function useCashflowSummary(year: number, month: number) {
  return useQuery({
    queryKey: financeKeys.summary(year, month),
    queryFn: () => fetchCashflowSummary(year, month),
    staleTime: 1000 * 30, // 30 seconds
  });
}

export function useExpensesList(query: ListExpensesQueryDto) {
  return useQuery({
    queryKey: financeKeys.expenses(query),
    queryFn: () => fetchExpensesList(query),
    staleTime: 1000 * 15,
  });
}

export function useSetStartingBalance() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (dto: SetStartingBalanceDto) => setStartingBalance(dto),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: financeKeys.summary(variables.year, variables.month),
      });
    },
  });
}

export function useCreateExpense() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (dto: CreateExpenseDto) => createExpense(dto),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: financeKeys.all });
    },
  });
}

export function useDeleteExpense() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteExpense(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: financeKeys.all });
    },
  });
}
