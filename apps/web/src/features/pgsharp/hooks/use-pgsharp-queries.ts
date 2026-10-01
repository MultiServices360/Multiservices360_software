import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import type {
  GamingBillingCycle,
  ListGamingAccountsQueryDto,
} from '@ms360/shared';

import {
  adminAdjustSlotPrice,
  assignGamingSlot,
  createGamingAccount,
  createGamingMailbox,
  createGamingProduct,
  createPriceCorrection,
  deleteGamingAccount,
  deleteGamingDevice,
  deleteGamingMailbox,
  fetchGamingMetrics,
  getGamingAccount,
  listGamingAccounts,
  listGamingMailboxes,
  listGamingProducts,
  listPriceCorrections,
  listRenewalsBoard,
  migratePayersToExistingKey,
  migratePayersToNewKey,
  releaseGamingSlot,
  renewGamingKey,
  reviewPriceCorrection,
  setPrepaidRenewal,
  unsetPrepaidRenewal,
  updateGamingAccount,
  updateGamingMailbox,
  updateGamingSlot,
  type RenewalsStatus,
} from '../api/pgsharp-api';
import { customersKeys } from '../../customers/hooks/customers-keys';
import { pgsharpKeys } from './pgsharp-keys';

export function useGamingAccounts(
  params?: Partial<ListGamingAccountsQueryDto>,
) {
  return useQuery({
    queryKey: pgsharpKeys.accounts(params),
    queryFn: () => listGamingAccounts(params),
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
      const [metrics, accountsPage, expiring, expired] = await Promise.all([
        fetchGamingMetrics(),
        listGamingAccounts({ pageSize: 50 }),
        listRenewalsBoard('expiring'),
        listRenewalsBoard('expired'),
      ]);
      return { metrics, accounts: accountsPage.items, expiring, expired };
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
      void queryClient.invalidateQueries({ queryKey: customersKeys.all });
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

export function useUpdateGamingAccount() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      dto,
    }: {
      id: string;
      dto: Parameters<typeof updateGamingAccount>[1];
    }) => updateGamingAccount(id, dto),
    onSuccess: async (updated) => {
      queryClient.setQueryData(pgsharpKeys.account(updated.id), updated);
      await invalidateGaming(queryClient);
    },
  });
}

export function useDeleteGamingAccount() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteGamingAccount(id),
    onSuccess: async () => {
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

export function useUpdateGamingMailbox() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      dto,
    }: {
      id: string;
      dto: Parameters<typeof updateGamingMailbox>[1];
    }) => updateGamingMailbox(id, dto),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: pgsharpKeys.mailboxes() });
      await invalidateGaming(queryClient);
    },
  });
}

export function useDeleteGamingMailbox() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteGamingMailbox(id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: pgsharpKeys.mailboxes() });
    },
  });
}

export function useMigratePayersToExistingKey() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      dto,
    }: {
      id: string;
      dto: Parameters<typeof migratePayersToExistingKey>[1];
    }) => migratePayersToExistingKey(id, dto),
    onSuccess: async () => {
      await invalidateGaming(queryClient);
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

export function usePriceCorrections(
  status: 'PENDING' | 'APPLIED' | 'REJECTED',
  enabled = true,
) {
  return useQuery({
    queryKey: pgsharpKeys.priceCorrections(status),
    queryFn: () => listPriceCorrections({ status }),
    enabled,
  });
}

export function useCreatePriceCorrection() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      deviceId,
      dto,
    }: {
      deviceId: string;
      dto: Parameters<typeof createPriceCorrection>[1];
    }) => createPriceCorrection(deviceId, dto),
    onSuccess: async () => {
      await invalidateGaming(queryClient);
    },
  });
}

export function useReviewPriceCorrection() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      dto,
    }: {
      id: string;
      dto: Parameters<typeof reviewPriceCorrection>[1];
    }) => reviewPriceCorrection(id, dto),
    onSuccess: async () => {
      await invalidateGaming(queryClient);
      await queryClient.invalidateQueries({ queryKey: financeQueryKey });
    },
  });
}

const financeQueryKey = ['finance'] as const;

export function useAdminAdjustSlotPrice() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      deviceId,
      dto,
    }: {
      deviceId: string;
      dto: Parameters<typeof adminAdjustSlotPrice>[1];
    }) => adminAdjustSlotPrice(deviceId, dto),
    onSuccess: async () => {
      await invalidateGaming(queryClient);
      await queryClient.invalidateQueries({ queryKey: financeQueryKey });
    },
  });
}
