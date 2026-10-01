import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import type { CreateCustomerDto, UpdateCustomerDto } from '@ms360/shared';

import {
  createCustomer,
  fetchCustomerProfile,
  listCustomers,
  updateCustomer,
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

export function useCustomerProfile(id: string | undefined) {
  return useQuery({
    queryKey: customersKeys.profile(id ?? ''),
    queryFn: () => fetchCustomerProfile(id ?? ''),
    enabled: Boolean(id),
  });
}

export function useCreateCustomer() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (dto: CreateCustomerDto) => createCustomer(dto),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: customersKeys.all });
    },
  });
}

export function useUpdateCustomer() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, dto }: { id: string; dto: UpdateCustomerDto }) =>
      updateCustomer(id, dto),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: customersKeys.all });
    },
  });
}
