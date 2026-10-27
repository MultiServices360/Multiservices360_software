import type {
  CreatePlatformOfferDto,
  CreatePlatformOrderDto,
  CreatePlatformSkuDto,
  CreatePlatformSupplierDto,
  ListPlatformOrdersQueryDto,
  ListPlatformSkusQueryDto,
  UpdatePlatformOfferDto,
  UpdatePlatformOrderDto,
  UpdatePlatformSkuDto,
  UpdatePlatformSupplierDto,
} from '@ms360/shared';

import { PlatformOffer } from '../entities/platform-offer.entity';
import { PlatformOrder } from '../entities/platform-order.entity';
import { PlatformSku } from '../entities/platform-sku.entity';
import { PlatformSupplier } from '../entities/platform-supplier.entity';

export type PaginatedPlatformOrders = {
  items: PlatformOrder[];
  total: number;
  page: number;
  pageSize: number;
};

export type CreatePlatformOrderInput = CreatePlatformOrderDto & {
  soldByUserId: string;
};

export type RefundPlatformOrderInput = {
  id: string;
  asOf: Date;
  refundBs: number;
  platform: string;
  description: string;
};

export abstract class PlatformRepository {
  abstract listSuppliers(): Promise<PlatformSupplier[]>;
  abstract createSupplier(
    dto: CreatePlatformSupplierDto,
  ): Promise<PlatformSupplier>;
  abstract updateSupplier(
    id: string,
    dto: UpdatePlatformSupplierDto,
  ): Promise<PlatformSupplier>;

  abstract listSkus(query: ListPlatformSkusQueryDto): Promise<PlatformSku[]>;
  abstract createSku(dto: CreatePlatformSkuDto): Promise<PlatformSku>;
  abstract updateSku(
    id: string,
    dto: UpdatePlatformSkuDto,
  ): Promise<PlatformSku>;

  abstract listOffers(): Promise<PlatformOffer[]>;
  abstract createOffer(dto: CreatePlatformOfferDto): Promise<PlatformOffer>;
  abstract updateOffer(
    id: string,
    dto: UpdatePlatformOfferDto,
  ): Promise<PlatformOffer>;

  abstract createOrder(input: CreatePlatformOrderInput): Promise<PlatformOrder>;
  abstract listOrders(
    query: ListPlatformOrdersQueryDto,
  ): Promise<PaginatedPlatformOrders>;
  abstract findOrder(id: string): Promise<PlatformOrder>;
  abstract updateOrder(
    id: string,
    dto: UpdatePlatformOrderDto,
  ): Promise<PlatformOrder>;
  abstract deleteOrder(id: string): Promise<void>;
  abstract failOrder(id: string): Promise<PlatformOrder>;
  abstract refundOrder(input: RefundPlatformOrderInput): Promise<PlatformOrder>;
}
