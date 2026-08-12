import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import type { GamingBillingCycle } from '@ms360/shared';

import {
  assignGamingSlot,
  createGamingAccount,
  createGamingMailbox,
  createGamingProduct,
  deleteGamingDevice,
  fetchGamingMetrics,
  getGamingAccount,
  listGamingAccounts,
  listGamingMailboxes,
  listGamingProducts,
  listRenewalsBoard,
  migratePayersToNewKey,
  releaseGamingSlot,
  renewGamingKey,
  setPrepaidRenewal,
  unsetPrepaidRenewal,
  updateGamingSlot,
  type RenewalsStatus,
} from '../api/pgsharp-api';
import { pgsharpKeys } from './pgsharp-keys';

export function useGamingAccounts(billingCycle?: GamingBillingCycle) {
  return useQuery({
    queryKey: pgsharpKeys.accounts(billingCycle),
    queryFn: () => listGamingAccounts(billingCycle),
  });
}

export function useGamingAccount(id: string | undefined) {
  return useQuery({
    queryKey: pgsharpKeys.account(id ?? ''),
    queryFn: () => getGamingAccount(id!),
    enabled: Boolean(id),
  });
}

export function useRenewalsBoard(
  status: RenewalsStatus,
  billingCycle?: GamingBillingCycle,
) {
  return useQuery({
    queryKey: pgsharpKeys.renewals(status, billingCycle),
    queryFn: () => listRenewalsBoard(status, billingCycle),
  });
}

export function useGamingMetrics() {
  return useQuery({
    queryKey: pgsharpKeys.metrics(),
    queryFn: fetchGamingMetrics,
  });
}

export function useGamingProducts() {
  return useQuery({
    queryKey: pgsharpKeys.products(),
    queryFn: listGamingProducts,
  });
}

export function useGamingMailboxes() {
  return useQuery({
    queryKey: pgsharpKeys.mailboxes(),
    queryFn: listGamingMailboxes,
  });
}

export function useDashboardHome() {
  return useQuery({
    queryKey: pgsharpKeys.dashboard(),
    queryFn: async () => {
      const [metrics, accounts, expiring, expired] = await Promise.all([
        fetchGamingMetrics(),
        listGamingAccounts(),
        listRenewalsBoard('expiring'),
        listRenewalsBoard('expired'),
      ]);
      return { metrics, accounts, expiring, expired };
    },
  });
}

async function invalidateGaming(queryClient: ReturnType<typeof useQueryClient>) {
  await queryClient.invalidateQueries({ queryKey: pgsharpKeys.all });
}

export function useCreateGamingAccount() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createGamingAccount,
    onSuccess: async () => {
      await invalidateGaming(queryClient);
    },
  });
}

export function useAssignGamingSlot() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      deviceId,
      dto,
    }: {
      deviceId: string;
      dto: Parameters<typeof assignGamingSlot>[1];
    }) => assignGamingSlot(deviceId, dto),
    onSuccess: async (result) => {
      queryClient.setQueryData(
        pgsharpKeys.account(result.account.id),
        result.account,
      );
      await invalidateGaming(queryClient);
    },
  });
}

export function useRenewGamingKey() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      dto,
    }: {
      id: string;
      dto: Parameters<typeof renewGamingKey>[1];
    }) => renewGamingKey(id, dto),
    onSuccess: async (result) => {
      queryClient.setQueryData(
        pgsharpKeys.account(result.account.id),
        result.account,
      );
      await invalidateGaming(queryClient);
    },
  });
}

export function useMigratePayers() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      dto,
    }: {
      id: string;
      dto: Parameters<typeof migratePayersToNewKey>[1];
    }) => migratePayersToNewKey(id, dto),
    onSuccess: async () => {
      await invalidateGaming(queryClient);
    },
  });
}

export function useUpdateGamingSlot() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      deviceId,
      dto,
    }: {
      deviceId: string;
      dto: Parameters<typeof updateGamingSlot>[1];
    }) => updateGamingSlot(deviceId, dto),
    onSuccess: async (result) => {
      queryClient.setQueryData(
        pgsharpKeys.account(result.account.id),
        result.account,
      );
      await invalidateGaming(queryClient);
    },
  });
}

export function useSetPrepaidRenewal() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      deviceId,
      dto,
    }: {
      deviceId: string;
      dto: Parameters<typeof setPrepaidRenewal>[1];
    }) => setPrepaidRenewal(deviceId, dto),
    onSuccess: async (result) => {
      queryClient.setQueryData(
        pgsharpKeys.account(result.account.id),
        result.account,
      );
      await invalidateGaming(queryClient);
    },
  });
}

export function useUnsetPrepaidRenewal() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (deviceId: string) => unsetPrepaidRenewal(deviceId),
    onSuccess: async (result) => {
      queryClient.setQueryData(
        pgsharpKeys.account(result.account.id),
        result.account,
      );
      await invalidateGaming(queryClient);
    },
  });
}

export function useReleaseGamingSlot() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (deviceId: string) => releaseGamingSlot(deviceId),
    onSuccess: async (result) => {
      queryClient.setQueryData(
        pgsharpKeys.account(result.account.id),
        result.account,
      );
      await invalidateGaming(queryClient);
    },
  });
}

export function useDeleteGamingDevice() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (deviceId: string) => deleteGamingDevice(deviceId),
    onSuccess: async (result) => {
      queryClient.setQueryData(
        pgsharpKeys.account(result.account.id),
        result.account,
      );
      await invalidateGaming(queryClient);
    },
  });
}

export function useCreateGamingMailbox() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createGamingMailbox,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: pgsharpKeys.mailboxes() });
    },
  });
}

export function useCreateGamingProduct() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createGamingProduct,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: pgsharpKeys.products() });
    },
  });
}
