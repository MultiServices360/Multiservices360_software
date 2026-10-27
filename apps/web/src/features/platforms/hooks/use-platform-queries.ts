import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type {
  CreatePlatformOfferDto,
  CreatePlatformOrderDto,
  CreatePlatformSkuDto,
  CreatePlatformSupplierDto,
  ListPlatformOrdersQueryDto,
  ListPlatformSkusQueryDto,
  PlatformMenu,
  PlatformRefundDto,
  UpdatePlatformOfferDto,
  UpdatePlatformOrderDto,
  UpdatePlatformSkuDto,
  UpdatePlatformSupplierDto,
} from '@ms360/shared';

import { financeKeys } from '../../finance/hooks/finance-keys';
import {
  createPlatformOffer,
  createPlatformOrder,
  createPlatformSku,
  createPlatformSupplier,
  deletePlatformOrder,
  failPlatformOrder,
  getPlatformOrder,
  listPlatformOffers,
  listPlatformOrders,
  listPlatformSkus,
  listPlatformSuppliers,
  refundPlatformOrder,
  updatePlatformOffer,
  updatePlatformOrder,
  updatePlatformSku,
  updatePlatformSupplier,
} from '../api/platforms-api';
import { platformKeys } from './platform-keys';

export function usePlatformSuppliers() {
  return useQuery({
    queryKey: platformKeys.suppliers(),
    queryFn: listPlatformSuppliers,
  });
}

export function usePlatformSkus(menu?: PlatformMenu) {
  const query: ListPlatformSkusQueryDto = {};
  if (menu) query.menu = menu;
  return useQuery({
    queryKey: platformKeys.skus(menu),
    queryFn: () => listPlatformSkus(query),
  });
}

export function usePlatformOffers() {
  return useQuery({
    queryKey: platformKeys.offers(),
    queryFn: listPlatformOffers,
  });
}

export function usePlatformOrders(
  query: Partial<ListPlatformOrdersQueryDto> & { menu: PlatformMenu },
) {
  return useQuery({
    queryKey: platformKeys.orders(query),
    queryFn: () => listPlatformOrders(query),
  });
}

export function usePlatformOrder(id: string) {
  return useQuery({
    queryKey: platformKeys.order(id),
    queryFn: () => getPlatformOrder(id),
  });
}

function invalidatePlatforms(queryClient: ReturnType<typeof useQueryClient>) {
  void queryClient.invalidateQueries({ queryKey: platformKeys.all });
}

export function useCreatePlatformSupplier() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (dto: CreatePlatformSupplierDto) => createPlatformSupplier(dto),
    onSuccess: () => invalidatePlatforms(queryClient),
  });
}

export function useUpdatePlatformSupplier() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      dto,
    }: {
      id: string;
      dto: UpdatePlatformSupplierDto;
    }) => updatePlatformSupplier(id, dto),
    onSuccess: () => invalidatePlatforms(queryClient),
  });
}

export function useCreatePlatformSku() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (dto: CreatePlatformSkuDto) => createPlatformSku(dto),
    onSuccess: () => invalidatePlatforms(queryClient),
  });
}

export function useUpdatePlatformSku() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, dto }: { id: string; dto: UpdatePlatformSkuDto }) =>
      updatePlatformSku(id, dto),
    onSuccess: () => invalidatePlatforms(queryClient),
  });
}

export function useCreatePlatformOffer() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (dto: CreatePlatformOfferDto) => createPlatformOffer(dto),
    onSuccess: () => invalidatePlatforms(queryClient),
  });
}

export function useUpdatePlatformOffer() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, dto }: { id: string; dto: UpdatePlatformOfferDto }) =>
      updatePlatformOffer(id, dto),
    onSuccess: () => invalidatePlatforms(queryClient),
  });
}

export function useCreatePlatformOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (dto: CreatePlatformOrderDto) => createPlatformOrder(dto),
    onSuccess: () => {
      invalidatePlatforms(queryClient);
      void queryClient.invalidateQueries({ queryKey: financeKeys.all });
    },
  });
}

export function useFailPlatformOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => failPlatformOrder(id),
    onSuccess: () => invalidatePlatforms(queryClient),
  });
}

export function useRefundPlatformOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, dto }: { id: string; dto: PlatformRefundDto }) =>
      refundPlatformOrder(id, dto),
    onSuccess: () => {
      invalidatePlatforms(queryClient);
      void queryClient.invalidateQueries({ queryKey: financeKeys.all });
    },
  });
}

export function useUpdatePlatformOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, dto }: { id: string; dto: UpdatePlatformOrderDto }) =>
      updatePlatformOrder(id, dto),
    onSuccess: () => {
      invalidatePlatforms(queryClient);
      void queryClient.invalidateQueries({ queryKey: financeKeys.all });
    },
  });
}

export function useDeletePlatformOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deletePlatformOrder(id),
    onSuccess: () => {
      invalidatePlatforms(queryClient);
      void queryClient.invalidateQueries({ queryKey: financeKeys.all });
    },
  });
}
