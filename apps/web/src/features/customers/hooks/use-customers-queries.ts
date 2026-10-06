import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import type {
  AddCustomerAdvanceDto,
  CreateCustomerDto,
  UpdateCustomerDto,
} from '@ms360/shared';

import { financeKeys } from '../../finance/hooks/finance-keys';
import { pgsharpKeys } from '../../pgsharp/hooks/pgsharp-keys';
import {
  addCustomerAdvance,
  clearCustomerAdvance,
  createCustomer,
  fetchCustomerProfile,
  listCustomers,
  updateCustomer,
  type CustomerProfileListParams,
  type ListCustomersParams,
} from '../api/customers-api';
import { customersKeys } from './customers-keys';

export function useCustomers(params: ListCustomersParams, enabled = true) {
  return useQuery({
    queryKey: customersKeys.list(params),
    queryFn: () => listCustomers(params),
    placeholderData: keepPreviousData,
    enabled,
  });
}

export function useCustomerProfile(
  id: string | undefined,
  params: CustomerProfileListParams = {},
) {
  return useQuery({
    queryKey: customersKeys.profile(id ?? '', params),
    queryFn: () => fetchCustomerProfile(id ?? '', params),
    placeholderData: keepPreviousData,
    enabled: Boolean(id),
  });
}

function invalidateCustomers(queryClient: ReturnType<typeof useQueryClient>) {
  void queryClient.invalidateQueries({ queryKey: customersKeys.all });
  void queryClient.invalidateQueries({ queryKey: pgsharpKeys.all });
  void queryClient.invalidateQueries({ queryKey: financeKeys.all });
}

export function useCreateCustomer() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (dto: CreateCustomerDto) => createCustomer(dto),
    onSuccess: () => invalidateCustomers(queryClient),
  });
}

export function useUpdateCustomer() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, dto }: { id: string; dto: UpdateCustomerDto }) =>
      updateCustomer(id, dto),
    onSuccess: () => invalidateCustomers(queryClient),
  });
}

export function useAddCustomerAdvance() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, dto }: { id: string; dto: AddCustomerAdvanceDto }) =>
      addCustomerAdvance(id, dto),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: customersKeys.all });
      void queryClient.invalidateQueries({ queryKey: pgsharpKeys.all });
    },
  });
}

export function useClearCustomerAdvance() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => clearCustomerAdvance(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: customersKeys.all });
      void queryClient.invalidateQueries({ queryKey: pgsharpKeys.all });
    },
  });
}
