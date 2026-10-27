import type {
  CreateTopUpOfferDto,
  CreateTopUpOrderDto,
  CreateTopUpSkuDto,
  CreateTopUpSupplierDto,
  ListTopUpOrdersQueryDto,
  UpdateTopUpOfferDto,
  UpdateTopUpOrderDto,
  UpdateTopUpSkuDto,
  UpdateTopUpSupplierDto,
} from '@ms360/shared';

import type { TopUpComparison } from '../entities/topup-comparison';
import { TopUpOffer } from '../entities/topup-offer.entity';
import { TopUpOrder } from '../entities/topup-order.entity';
import { TopUpSku } from '../entities/topup-sku.entity';
import { TopUpSupplier } from '../entities/topup-supplier.entity';

export type PaginatedTopUpOrders = {
  items: TopUpOrder[];
  total: number;
  page: number;
  pageSize: number;
};

export type CreateTopUpOrderInput = CreateTopUpOrderDto & {
  soldByUserId: string;
  costBs: number;
};

export abstract class TopUpRepository {
  abstract listSuppliers(): Promise<TopUpSupplier[]>;
  abstract createSupplier(dto: CreateTopUpSupplierDto): Promise<TopUpSupplier>;
  abstract updateSupplier(
    id: string,
    dto: UpdateTopUpSupplierDto,
  ): Promise<TopUpSupplier>;

  abstract listSkus(): Promise<TopUpSku[]>;
  abstract createSku(dto: CreateTopUpSkuDto): Promise<TopUpSku>;
  abstract updateSku(id: string, dto: UpdateTopUpSkuDto): Promise<TopUpSku>;

  abstract listOffers(): Promise<TopUpOffer[]>;
  abstract createOffer(dto: CreateTopUpOfferDto): Promise<TopUpOffer>;
  abstract updateOffer(
    id: string,
    dto: UpdateTopUpOfferDto,
  ): Promise<TopUpOffer>;

  abstract createOrder(input: CreateTopUpOrderInput): Promise<TopUpOrder>;
  abstract findOrderById(id: string): Promise<TopUpOrder | null>;
  abstract updateOrder(
    id: string,
    dto: UpdateTopUpOrderDto,
  ): Promise<TopUpOrder>;
  abstract deleteOrder(id: string): Promise<void>;
  abstract collectOrder(id: string): Promise<TopUpOrder>;
  abstract deliverOrder(id: string): Promise<TopUpOrder>;
  abstract failOrder(id: string): Promise<TopUpOrder>;
  abstract listOrders(
    query: ListTopUpOrdersQueryDto,
  ): Promise<PaginatedTopUpOrders>;

  abstract getComparison(skuId?: string): Promise<TopUpComparison>;
  abstract seedSuggestedCatalog(): Promise<{
    suppliersCreated: number;
    skusCreated: number;
  }>;
}
