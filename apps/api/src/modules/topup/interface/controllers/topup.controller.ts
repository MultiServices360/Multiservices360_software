import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { USER_ROLES } from '@ms360/shared';

import { ZodValidationPipe } from '../../../../core/pipes';
import { CurrentUser } from '../../../auth/interface/decorators/current-user.decorator';
import { Roles } from '../../../auth/interface/decorators/roles.decorator';
import { JwtAuthGuard } from '../../../auth/interface/guards/jwt-auth.guard';
import { RolesGuard } from '../../../auth/interface/guards/roles.guard';
import type { AccessTokenPayload } from '../../../auth/domain/services/jwt-token.service';
import { CollectTopUpOrderUseCase } from '../../application/use-cases/collect-topup-order.use-case';
import { CreateTopUpOfferUseCase } from '../../application/use-cases/create-topup-offer.use-case';
import { CreateTopUpOrderUseCase } from '../../application/use-cases/create-topup-order.use-case';
import { CreateTopUpSkuUseCase } from '../../application/use-cases/create-topup-sku.use-case';
import { CreateTopUpSupplierUseCase } from '../../application/use-cases/create-topup-supplier.use-case';
import { DeleteTopUpOrderUseCase } from '../../application/use-cases/delete-topup-order.use-case';
import { DeliverTopUpOrderUseCase } from '../../application/use-cases/deliver-topup-order.use-case';
import { FailTopUpOrderUseCase } from '../../application/use-cases/fail-topup-order.use-case';
import { GetTopUpComparisonUseCase } from '../../application/use-cases/get-topup-comparison.use-case';
import { GetTopUpOrderUseCase } from '../../application/use-cases/get-topup-order.use-case';
import { ListTopUpOffersUseCase } from '../../application/use-cases/list-topup-offers.use-case';
import { ListTopUpOrdersUseCase } from '../../application/use-cases/list-topup-orders.use-case';
import { ListTopUpSkusUseCase } from '../../application/use-cases/list-topup-skus.use-case';
import { ListTopUpSuppliersUseCase } from '../../application/use-cases/list-topup-suppliers.use-case';
import { SeedTopUpCatalogUseCase } from '../../application/use-cases/seed-topup-catalog.use-case';
import { UpdateTopUpOfferUseCase } from '../../application/use-cases/update-topup-offer.use-case';
import { UpdateTopUpOrderUseCase } from '../../application/use-cases/update-topup-order.use-case';
import { UpdateTopUpSkuUseCase } from '../../application/use-cases/update-topup-sku.use-case';
import { UpdateTopUpSupplierUseCase } from '../../application/use-cases/update-topup-supplier.use-case';
import {
  createTopUpOfferSchema,
  createTopUpOrderSchema,
  createTopUpSkuSchema,
  createTopUpSupplierSchema,
  listTopUpOrdersQuerySchema,
  topUpComparisonQuerySchema,
  updateTopUpOfferSchema,
  updateTopUpOrderSchema,
  updateTopUpSkuSchema,
  updateTopUpSupplierSchema,
  type CreateTopUpOfferDto,
  type CreateTopUpOrderDto,
  type CreateTopUpSkuDto,
  type CreateTopUpSupplierDto,
  type ListTopUpOrdersQueryDto,
  type TopUpComparisonQueryDto,
  type UpdateTopUpOfferDto,
  type UpdateTopUpOrderDto,
  type UpdateTopUpSkuDto,
  type UpdateTopUpSupplierDto,
} from '../dto';
import { TopUpResponseMapper } from '../mappers/topup.response-mapper';

@Controller('topups')
@UseGuards(JwtAuthGuard, RolesGuard)
export class TopUpController {
  constructor(
    private readonly listSuppliers: ListTopUpSuppliersUseCase,
    private readonly createSupplier: CreateTopUpSupplierUseCase,
    private readonly updateSupplier: UpdateTopUpSupplierUseCase,
    private readonly listSkus: ListTopUpSkusUseCase,
    private readonly createSku: CreateTopUpSkuUseCase,
    private readonly updateSku: UpdateTopUpSkuUseCase,
    private readonly listOffers: ListTopUpOffersUseCase,
    private readonly createOffer: CreateTopUpOfferUseCase,
    private readonly updateOffer: UpdateTopUpOfferUseCase,
    private readonly listOrders: ListTopUpOrdersUseCase,
    private readonly getOrder: GetTopUpOrderUseCase,
    private readonly createOrder: CreateTopUpOrderUseCase,
    private readonly updateOrder: UpdateTopUpOrderUseCase,
    private readonly deleteOrder: DeleteTopUpOrderUseCase,
    private readonly collectOrder: CollectTopUpOrderUseCase,
    private readonly deliverOrder: DeliverTopUpOrderUseCase,
    private readonly failOrder: FailTopUpOrderUseCase,
    private readonly getComparison: GetTopUpComparisonUseCase,
    private readonly seedCatalog: SeedTopUpCatalogUseCase,
  ) {}

  @Get('suppliers')
  @Roles(USER_ROLES.ADMIN, USER_ROLES.OPERATOR)
  async getSuppliers() {
    const items = await this.listSuppliers.execute();
    return items.map((item) => TopUpResponseMapper.toSupplier(item));
  }

  @Post('suppliers')
  @Roles(USER_ROLES.ADMIN, USER_ROLES.OPERATOR)
  async postSupplier(
    @Body(new ZodValidationPipe(createTopUpSupplierSchema))
    dto: CreateTopUpSupplierDto,
  ) {
    const supplier = await this.createSupplier.execute(dto);
    return TopUpResponseMapper.toSupplier(supplier);
  }

  @Patch('suppliers/:id')
  @Roles(USER_ROLES.ADMIN, USER_ROLES.OPERATOR)
  async patchSupplier(
    @Param('id') id: string,
    @Body(new ZodValidationPipe(updateTopUpSupplierSchema))
    dto: UpdateTopUpSupplierDto,
  ) {
    const supplier = await this.updateSupplier.execute(id, dto);
    return TopUpResponseMapper.toSupplier(supplier);
  }

  @Get('skus')
  @Roles(USER_ROLES.ADMIN, USER_ROLES.OPERATOR)
  async getSkus() {
    const items = await this.listSkus.execute();
    return items.map((item) => TopUpResponseMapper.toSku(item));
  }

  @Post('skus')
  @Roles(USER_ROLES.ADMIN, USER_ROLES.OPERATOR)
  async postSku(
    @Body(new ZodValidationPipe(createTopUpSkuSchema)) dto: CreateTopUpSkuDto,
  ) {
    const sku = await this.createSku.execute(dto);
    return TopUpResponseMapper.toSku(sku);
  }

  @Patch('skus/:id')
  @Roles(USER_ROLES.ADMIN, USER_ROLES.OPERATOR)
  async patchSku(
    @Param('id') id: string,
    @Body(new ZodValidationPipe(updateTopUpSkuSchema)) dto: UpdateTopUpSkuDto,
  ) {
    const sku = await this.updateSku.execute(id, dto);
    return TopUpResponseMapper.toSku(sku);
  }

  @Get('offers')
  @Roles(USER_ROLES.ADMIN, USER_ROLES.OPERATOR)
  async getOffers() {
    const items = await this.listOffers.execute();
    return items.map((item) => TopUpResponseMapper.toOffer(item));
  }

  @Post('offers')
  @Roles(USER_ROLES.ADMIN, USER_ROLES.OPERATOR)
  async postOffer(
    @Body(new ZodValidationPipe(createTopUpOfferSchema))
    dto: CreateTopUpOfferDto,
  ) {
    const offer = await this.createOffer.execute(dto);
    return TopUpResponseMapper.toOffer(offer);
  }

  @Patch('offers/:id')
  @Roles(USER_ROLES.ADMIN, USER_ROLES.OPERATOR)
  async patchOffer(
    @Param('id') id: string,
    @Body(new ZodValidationPipe(updateTopUpOfferSchema))
    dto: UpdateTopUpOfferDto,
  ) {
    const offer = await this.updateOffer.execute(id, dto);
    return TopUpResponseMapper.toOffer(offer);
  }

  @Get('orders')
  @Roles(USER_ROLES.ADMIN, USER_ROLES.OPERATOR)
  async getOrders(
    @Query(new ZodValidationPipe(listTopUpOrdersQuerySchema))
    query: ListTopUpOrdersQueryDto,
  ) {
    const page = await this.listOrders.execute(query);
    return TopUpResponseMapper.toOrderPage(page);
  }

  @Post('orders')
  @Roles(USER_ROLES.ADMIN, USER_ROLES.OPERATOR)
  async postOrder(
    @CurrentUser() user: AccessTokenPayload,
    @Body(new ZodValidationPipe(createTopUpOrderSchema))
    dto: CreateTopUpOrderDto,
  ) {
    const order = await this.createOrder.execute(dto, user.sub);
    return TopUpResponseMapper.toOrder(order);
  }

  @Get('orders/:id')
  @Roles(USER_ROLES.ADMIN, USER_ROLES.OPERATOR)
  async getOrderById(@Param('id') id: string) {
    const order = await this.getOrder.execute(id);
    return TopUpResponseMapper.toOrder(order);
  }

  @Patch('orders/:id')
  @Roles(USER_ROLES.ADMIN)
  async patchOrder(
    @Param('id') id: string,
    @Body(new ZodValidationPipe(updateTopUpOrderSchema))
    dto: UpdateTopUpOrderDto,
  ) {
    const order = await this.updateOrder.execute(id, dto);
    return TopUpResponseMapper.toOrder(order);
  }

  @Delete('orders/:id')
  @Roles(USER_ROLES.ADMIN)
  async deleteOrderById(@Param('id') id: string) {
    await this.deleteOrder.execute(id);
    return { ok: true };
  }

  @Post('orders/:id/collect')
  @Roles(USER_ROLES.ADMIN, USER_ROLES.OPERATOR)
  async collect(@Param('id') id: string) {
    const order = await this.collectOrder.execute(id);
    return TopUpResponseMapper.toOrder(order);
  }

  @Post('orders/:id/deliver')
  @Roles(USER_ROLES.ADMIN, USER_ROLES.OPERATOR)
  async deliver(@Param('id') id: string) {
    const order = await this.deliverOrder.execute(id);
    return TopUpResponseMapper.toOrder(order);
  }

  @Post('orders/:id/fail')
  @Roles(USER_ROLES.ADMIN, USER_ROLES.OPERATOR)
  async fail(@Param('id') id: string) {
    const order = await this.failOrder.execute(id);
    return TopUpResponseMapper.toOrder(order);
  }

  @Get('compare')
  @Roles(USER_ROLES.ADMIN, USER_ROLES.OPERATOR)
  async compare(
    @Query(new ZodValidationPipe(topUpComparisonQuerySchema))
    query: TopUpComparisonQueryDto,
  ) {
    const comparison =
      query.skuId !== undefined
        ? await this.getComparison.execute(query.skuId)
        : await this.getComparison.execute();
    return TopUpResponseMapper.toComparison(comparison);
  }

  @Post('catalog/seed')
  @Roles(USER_ROLES.ADMIN, USER_ROLES.OPERATOR)
  seed() {
    return this.seedCatalog.execute();
  }
}
