import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type {
  CreateTopUpOfferDto,
  CreateTopUpOrderDto,
  CreateTopUpSkuDto,
  CreateTopUpSupplierDto,
  ListTopUpOrdersQueryDto,
  UpdateTopUpOfferDto,
  UpdateTopUpSkuDto,
  UpdateTopUpSupplierDto,
} from '@ms360/shared';

import { financeKeys } from '../../finance/hooks/finance-keys';
import {
  createTopUpOffer,
  createTopUpOrder,
  deliverTopUpOrder,
  failTopUpOrder,
  collectTopUpOrder,
  createTopUpSku,
  createTopUpSupplier,
  fetchTopUpComparison,
  listTopUpOffers,
  listTopUpOrders,
  listTopUpSkus,
  listTopUpSuppliers,
  seedTopUpCatalog,
  updateTopUpOffer,
  updateTopUpSku,
  updateTopUpSupplier,
  type TopUpOrder,
} from '../api/topup-api';
import { topupKeys } from './topup-keys';

export function useTopUpSuppliers() {
  return useQuery({
    queryKey: topupKeys.suppliers(),
    queryFn: listTopUpSuppliers,
  });
}

export function useTopUpSkus() {
  return useQuery({
    queryKey: topupKeys.skus(),
    queryFn: listTopUpSkus,
  });
}

export function useTopUpOffers() {
  return useQuery({
    queryKey: topupKeys.offers(),
    queryFn: listTopUpOffers,
  });
}

export function useTopUpOrders(query: Partial<ListTopUpOrdersQueryDto>) {
  return useQuery({
    queryKey: topupKeys.orders(query),
    queryFn: () => listTopUpOrders(query),
  });
}

export function useTopUpComparison(skuId?: string) {
  return useQuery({
    queryKey: topupKeys.comparison(skuId),
    queryFn: () =>
      skuId ? fetchTopUpComparison(skuId) : fetchTopUpComparison(),
  });
}

function invalidateCatalog(queryClient: ReturnType<typeof useQueryClient>) {
  void queryClient.invalidateQueries({ queryKey: topupKeys.all });
}

export function useCreateTopUpSupplier() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (dto: CreateTopUpSupplierDto) => createTopUpSupplier(dto),
    onSuccess: () => invalidateCatalog(queryClient),
  });
}

export function useUpdateTopUpSupplier() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, dto }: { id: string; dto: UpdateTopUpSupplierDto }) =>
      updateTopUpSupplier(id, dto),
    onSuccess: () => invalidateCatalog(queryClient),
  });
}

export function useCreateTopUpSku() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (dto: CreateTopUpSkuDto) => createTopUpSku(dto),
    onSuccess: () => invalidateCatalog(queryClient),
  });
}

export function useUpdateTopUpSku() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, dto }: { id: string; dto: UpdateTopUpSkuDto }) =>
      updateTopUpSku(id, dto),
    onSuccess: () => invalidateCatalog(queryClient),
  });
}

export function useCreateTopUpOffer() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (dto: CreateTopUpOfferDto) => createTopUpOffer(dto),
    onSuccess: () => invalidateCatalog(queryClient),
  });
}

export function useUpdateTopUpOffer() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, dto }: { id: string; dto: UpdateTopUpOfferDto }) =>
      updateTopUpOffer(id, dto),
    onSuccess: () => invalidateCatalog(queryClient),
  });
}

export function useCreateTopUpOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (dto: CreateTopUpOrderDto) => createTopUpOrder(dto),
    onSuccess: () => {
      invalidateCatalog(queryClient);
      void queryClient.invalidateQueries({ queryKey: financeKeys.all });
    },
  });
}

function useOrderAction(action: (id: string) => Promise<TopUpOrder>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: action,
    onSuccess: () => {
      invalidateCatalog(queryClient);
      void queryClient.invalidateQueries({ queryKey: financeKeys.all });
    },
  });
}

export function useCollectTopUpOrder() {
  return useOrderAction(collectTopUpOrder);
}

export function useDeliverTopUpOrder() {
  return useOrderAction(deliverTopUpOrder);
}

export function useFailTopUpOrder() {
  return useOrderAction(failTopUpOrder);
}

export function useSeedTopUpCatalog() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: seedTopUpCatalog,
    onSuccess: () => invalidateCatalog(queryClient),
  });
}
